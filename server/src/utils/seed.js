const User = require('../models/User');
const Disc = require('../models/Disc');
const PointCard = require('../models/PointCard');

// 生成点卡卡号/密码
function randStr(len) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < len; i += 1) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 3600 * 1000);
}

const sampleDiscs = [
  {
    nameCn: '战神：诸神黄昏',
    nameEn: 'God of War Ragnarok',
    type: 'PS5',
    manufacturer: 'Santa Monica Studio / 索尼互动娱乐',
    code: 'ECAS-00001',
    category: '动作冒险',
    region: '港版',
    language: '简体中文 / 繁体中文 / 英语',
    releaseDate: new Date('2022-11-09'),
    description: '奎托斯与阿特柔斯踏上北欧九界的冒险之旅，横跨诸神黄昏的史诗级动作冒险游戏。',
    stock: 25,
    sales: 132,
    prices: { original: 568, secondHand: 320, discount: 398, discountStart: daysFromNow(-5), discountEnd: daysFromNow(20) },
  },
  {
    nameCn: '最终幻想7 重生',
    nameEn: 'Final Fantasy VII Rebirth',
    type: 'PS5',
    manufacturer: 'Square Enix',
    code: 'ECAS-00002',
    category: '角色扮演',
    region: '港版',
    language: '简体中文 / 日语 / 英语',
    releaseDate: new Date('2024-02-29'),
    description: '克劳德一行人离开米德加后，在广阔世界展开的全新篇章。',
    stock: 18,
    sales: 88,
    prices: { original: 568, secondHand: 360, discount: 468, discountStart: daysFromNow(-2), discountEnd: daysFromNow(12) },
  },
  {
    nameCn: '蜘蛛侠2',
    nameEn: "Marvel's Spider-Man 2",
    type: 'PS5',
    manufacturer: 'Insomniac Games',
    code: 'ECAS-00003',
    category: '动作冒险',
    region: '港版',
    language: '简体中文 / 英语',
    releaseDate: new Date('2023-10-20'),
    description: '彼得·帕克与迈尔斯·莫拉莱斯双主角登场，自由穿梭纽约都市。',
    stock: 30,
    sales: 205,
    prices: { original: 568, secondHand: 330, discount: 0, discountStart: null, discountEnd: null },
  },
  {
    nameCn: '艾尔登法环',
    nameEn: 'Elden Ring',
    type: 'PS4',
    manufacturer: 'FromSoftware / 万代南梦宫',
    code: 'ECAS-00004',
    category: '动作角色扮演',
    region: '港版',
    language: '简体中文 / 英语',
    releaseDate: new Date('2022-02-25'),
    description: '宫崎英高与乔治·R·R·马丁联手打造的开放世界暗黑奇幻动作 RPG。',
    stock: 22,
    sales: 310,
    prices: { original: 468, secondHand: 258, discount: 328, discountStart: daysFromNow(-10), discountEnd: daysFromNow(5) },
  },
  {
    nameCn: '最后生还者 第二部',
    nameEn: 'The Last of Us Part II',
    type: 'PS4',
    manufacturer: 'Naughty Dog / 索尼互动娱乐',
    code: 'ECAS-00005',
    category: '动作冒险',
    region: '港版',
    language: '简体中文 / 英语',
    releaseDate: new Date('2020-06-19'),
    description: '艾莉在末世废墟中展开的复仇与救赎之旅，剧情与演出表现力极强。',
    stock: 15,
    sales: 176,
    prices: { original: 398, secondHand: 168, discount: 218, discountStart: daysFromNow(-1), discountEnd: daysFromNow(30) },
  },
  {
    nameCn: 'GT赛车7',
    nameEn: 'Gran Turismo 7',
    type: 'PS5',
    manufacturer: 'Polyphony Digital',
    code: 'ECAS-00006',
    category: '竞速',
    region: '港版',
    language: '简体中文 / 英语',
    releaseDate: new Date('2022-03-04'),
    description: '追求真实驾驶体验的赛车模拟系列正统续作，收录数百款车型与赛道。',
    stock: 12,
    sales: 64,
    prices: { original: 468, secondHand: 240, discount: 0, discountStart: null, discountEnd: null },
  },
  {
    nameCn: '地平线 西之绝境',
    nameEn: 'Horizon Forbidden West',
    type: 'PS4',
    manufacturer: 'Guerrilla Games',
    code: 'ECAS-00007',
    category: '动作冒险',
    region: '港版',
    language: '简体中文 / 英语',
    releaseDate: new Date('2022-02-18'),
    description: '机械兽横行的末世世界，埃洛伊踏上寻找答案的西部之旅。',
    stock: 20,
    sales: 95,
    prices: { original: 468, secondHand: 210, discount: 288, discountStart: daysFromNow(-3), discountEnd: daysFromNow(10) },
  },
  {
    nameCn: '生化危机4 重制版',
    nameEn: 'Resident Evil 4 Remake',
    type: 'PS5',
    manufacturer: 'Capcom',
    code: 'ECAS-00008',
    category: '生存恐怖',
    region: '港版',
    language: '简体中文 / 日语 / 英语',
    releaseDate: new Date('2023-03-24'),
    description: '经典生存恐怖作品全面重制，里昂深入欧洲乡村调查总统女儿失踪案。',
    stock: 28,
    sales: 240,
    prices: { original: 468, secondHand: 260, discount: 358, discountStart: daysFromNow(-7), discountEnd: daysFromNow(8) },
  },
];

/**
 * 初始化种子数据（仅在对应集合为空时插入）
 */
async function seed() {
  const results = [];

  // 管理员（超级管理员）
  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount === 0) {
    await User.create({ username: 'admin', password: 'YueMing802', nickname: '系统管理员', role: 'admin', points: 100000 });
    results.push('超级管理员 account: admin / YueMing802');
  }

  // 演示用户
  const userCount = await User.countDocuments({ role: 'user' });
  if (userCount === 0) {
    await User.create({ username: 'demo', password: 'demo123', nickname: '演示用户', role: 'user', points: 2000 });
    results.push('演示用户 account: demo / demo123');
  }

  // 光盘
  const discCount = await Disc.countDocuments();
  if (discCount === 0) {
    await Disc.insertMany(sampleDiscs);
    results.push(`示例光盘 ${sampleDiscs.length} 条`);
  }

  // 点卡
  const cardCount = await PointCard.countDocuments();
  if (cardCount === 0) {
    const cards = [];
    const faces = [500, 500, 1000, 2000];
    faces.forEach((fv) => {
      cards.push({ code: `PC${randStr(8)}`, password: randStr(6), faceValue: fv });
    });
    const created = await PointCard.insertMany(cards);
    results.push('示例点卡: ' + created.map((c) => `${c.code}/${c.password}(${c.faceValue}点)`).join(', '));
  }

  if (results.length) {
    console.log('[seed] 已初始化种子数据:');
    results.forEach((r) => console.log('  - ' + r));
  } else {
    console.log('[seed] 数据已存在，跳过初始化');
  }
}

module.exports = seed;
