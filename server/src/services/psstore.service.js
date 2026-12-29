const config = require('../config');
const PsProduct = require('../models/PsProduct');

/**
 * 栏目定义：直接对应 PS Store（港服）的官方分类
 * PS Store 只接受带持久化查询签名的请求，hash 见 config.psStore.hash
 */
const TABS = {
  deals: {
    label: '最新打折',
    categoryId: '3f772501-f6f8-49b7-abac-874a88ca4897', // cat.gma.AllDeals
    sortBy: null,
  },
  new: {
    label: '最新游戏',
    categoryId: 'd71e8e6d-0940-4e03-bd02-404fc7d31a31', // cat.gma.x_All_PS5_games
    sortBy: { name: 'productReleaseDate', isAscending: false }, // 推出日期：新 → 旧
  },
  preorder: {
    label: '预购',
    categoryId: '0d8b3716-872d-4714-aae1-782e4d17ff31', // cat.gma.PS5Pre-orders
    sortBy: null,
  },
  all: {
    label: '全部游戏',
    categoryId: 'd71e8e6d-0940-4e03-bd02-404fc7d31a31', // cat.gma.x_All_PS5_games
    sortBy: null,
  },
};

const TAB_KEYS = Object.keys(TABS);

// 封面图优先级
const IMAGE_ROLES = [
  'GAMEHUB_COVER_ART',
  'PORTRAIT_BANNER',
  'MASTER',
  'BACKGROUND',
  'SIXTEEN_BY_NINE_BANNER',
  'FOUR_BY_THREE_BANNER',
];

function pickImage(media = []) {
  const images = media.filter((m) => m && m.type === 'IMAGE' && m.url);
  for (const role of IMAGE_ROLES) {
    const hit = images.find((m) => m.role === role);
    if (hit) return hit.url;
  }
  return images[0] ? images[0].url : '';
}

/**
 * 请求 PS Store GraphQL（categoryGridRetrieve）
 */
async function fetchCategory(categoryId, sortBy, offset, size) {
  const variables = {
    id: categoryId,
    pageArgs: { size, offset },
    sortBy: sortBy || null,
    filterBy: [],
    facetOptions: [],
  };
  const query =
    `?operationName=categoryGridRetrieve` +
    `&variables=${encodeURIComponent(JSON.stringify(variables))}` +
    `&extensions=${encodeURIComponent(
      JSON.stringify({ persistedQuery: { version: 1, sha256Hash: config.psStore.hash } })
    )}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let res;
  try {
    res = await fetch(config.psStore.api + query, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'zh-HK,zh;q=0.9',
        'apollographql-client-name': config.psStore.clientName,
        'content-type': 'application/json',
        'x-psn-store-locale-override': config.psStore.locale,
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      },
    });
  } finally {
    clearTimeout(timer);
  }

  const json = await res.json().catch(() => null);
  const grid = json && json.data && json.data.categoryGridRetrieve;
  if (!grid) {
    const msg =
      (json && json.errors && json.errors[0] && json.errors[0].message) ||
      `PS Store 接口返回异常（HTTP ${res.status}）`;
    throw new Error(msg);
  }
  return grid;
}

/**
 * 同步单个栏目：抓取若干页并覆盖写入数据库
 */
async function syncTab(tab) {
  const conf = TABS[tab];
  if (!conf) throw new Error(`未知栏目：${tab}`);

  const { pageSize, pages } = config.psStore;
  const products = [];
  for (let i = 0; i < pages; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const grid = await fetchCategory(conf.categoryId, conf.sortBy, i * pageSize, pageSize);
    const list = grid.products || [];
    products.push(...list);
    if (list.length < pageSize) break; // 已到末页
  }

  const syncedAt = new Date();
  const docs = products
    .filter((p) => p && p.id)
    .map((p, index) => {
      const price = p.price || {};
      return {
        tab,
        psId: p.id,
        name: p.name || '',
        platforms: p.platforms || [],
        classification: p.localizedStoreDisplayClassification || '',
        image: pickImage(p.media),
        basePrice: price.basePrice || '',
        discountedPrice: price.discountedPrice || '',
        discountText: price.discountText || '',
        isFree: Boolean(price.isFree),
        storeUrl: `https://store.playstation.com/zh-hans-hk/product/${p.id}`,
        order: index,
        syncedAt,
      };
    });

  // 覆盖式更新：先清空该栏目旧数据
  await PsProduct.deleteMany({ tab });
  if (docs.length) await PsProduct.insertMany(docs);

  return { tab, count: docs.length, syncedAt };
}

/**
 * 同步全部栏目（手动刷新）
 */
async function syncAll() {
  const results = [];
  for (const tab of TAB_KEYS) {
    // eslint-disable-next-line no-await-in-loop
    results.push(await syncTab(tab));
  }
  return results;
}

/**
 * 若某栏目为空则同步一次（首次访问自动补齐，不做定时任务）
 */
async function ensureTab(tab) {
  const count = await PsProduct.countDocuments({ tab });
  if (count > 0) return null;
  return syncTab(tab);
}

module.exports = { TABS, TAB_KEYS, syncTab, syncAll, ensureTab };
