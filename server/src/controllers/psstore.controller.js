const PsProduct = require('../models/PsProduct');
const { TABS, TAB_KEYS, syncTab, syncAll, ensureTab } = require('../services/psstore.service');
const { success } = require('../utils/response');

// 栏目列表（含数据量与最近同步时间）
exports.tabs = async (ctx) => {
  const rows = await PsProduct.aggregate([
    { $group: { _id: '$tab', count: { $sum: 1 }, lastSyncedAt: { $max: '$syncedAt' } } },
  ]);
  const map = rows.reduce((acc, r) => {
    acc[r._id] = r;
    return acc;
  }, {});

  success(
    ctx,
    TAB_KEYS.map((key) => ({
      key,
      label: TABS[key].label,
      count: map[key] ? map[key].count : 0,
      lastSyncedAt: map[key] ? map[key].lastSyncedAt : null,
    }))
  );
};

// 栏目商品列表
exports.list = async (ctx) => {
  const tab = String(ctx.query.tab || '').trim();
  if (!TAB_KEYS.includes(tab)) ctx.throw(400, '栏目不存在');

  // 首次访问时补齐数据
  try {
    await ensureTab(tab);
  } catch (e) {
    // 抓取失败时仍返回已有数据，避免页面直接报错
    ctx.state.psError = e.message;
  }

  const page = Math.max(1, Number(ctx.query.page) || 1);
  const pageSize = Math.min(60, Math.max(1, Number(ctx.query.pageSize) || 24));

  const [total, list] = await Promise.all([
    PsProduct.countDocuments({ tab }),
    PsProduct.find({ tab })
      .sort({ order: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
  ]);

  success(ctx, {
    tab,
    label: TABS[tab].label,
    total,
    page,
    pageSize,
    list: list.map((p) => p.toClientJSON()),
    warning: ctx.state.psError || null,
  });
};

// 手动刷新（管理员）
exports.sync = async (ctx) => {
  const tab = ctx.request.body && ctx.request.body.tab;
  try {
    if (tab) {
      if (!TAB_KEYS.includes(tab)) ctx.throw(400, '栏目不存在');
      const result = await syncTab(tab);
      success(ctx, result, `${TABS[tab].label} 已更新 ${result.count} 条`);
    } else {
      const results = await syncAll();
      const sum = results.reduce((acc, r) => acc + r.count, 0);
      success(ctx, results, `已同步 ${results.length} 个栏目，共 ${sum} 条`);
    }
  } catch (e) {
    if (e.status && e.status < 500) throw e;
    ctx.throw(502, `PS Store 抓取失败：${e.message}`);
  }
};
