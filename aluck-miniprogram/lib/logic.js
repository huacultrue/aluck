// ⚠️ 本文件由 scripts/build.js 从 shared/ 自动生成，请勿直接编辑
/**
 * 幸运A · 共享纯逻辑（单一数据源）
 *
 * 这里只放与渲染无关、网站与小程序完全共用的算法：
 *  - 常量表（地支、亮度、宫位领域映射、星曜领域短语）
 *  - 天干地支换算（流年用）
 *  - 四化与星曜辅助方法（含辅星四化）
 *  - 格局检测 detectPatterns
 *  - 流月概要 monthlyOutline、每日幸运签 dailyLuck
 *
 * 由 scripts/build.js 分发到 aluck/logic.js（浏览器全局 ALuckLogic）
 * 与 aluck-miniprogram/lib/logic.js（CommonJS）。请勿直接编辑生成文件。
 */
// 用 IIFE 包裹，避免内部 const 与宿主页面全局作用域冲突
(function(root, factory){
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.ALuckLogic = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function(){


const BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
// 注意：index 0 = 甲。年份天干地支都以 4 年（甲子年）为基准。
const BR_RANK = { '庙':6,'旺':5,'得':4,'利':3,'平':2,'不':1,'陷':0 };
const OPPOSITE = { '子':'午','午':'子','丑':'未','未':'丑','寅':'申','申':'寅','卯':'酉','酉':'卯','辰':'戌','戌':'辰','巳':'亥','亥':'巳' };
const GOOD_AUX = ['左辅','右弼','天魁','天钺','文昌','文曲','禄存'];
const BAD_AUX = ['擎羊','陀罗','火星','铃星','地空','地劫'];
const PALACE_SHORT = {
  '命宫':'性格与底色','兄弟':'手足与合伙缘','夫妻':'婚姻与亲密关系','子女':'子女与晚辈缘',
  '财帛':'财运与赚钱方式','疾厄':'体质与内耗','迁移':'外出与异地运','仆役':'朋友圈与合作对象',
  '官禄':'事业与社会舞台','田宅':'家宅与不动产','福德':'心态与福气','父母':'长辈与贵人缘'
};
const DOMAIN_OF = {
  '命宫':'character','福德':'character','财帛':'wealth','田宅':'wealth','官禄':'career','迁移':'career',
  '夫妻':'love','子女':'family','父母':'family','兄弟':'social','仆役':'social','疾厄':'health'
};
const DOMAIN_WORD = {
  character:'性格与格局', wealth:'财富与资产', career:'事业与发展', love:'感情与婚姻',
  social:'人际与贵人', family:'家庭与亲人', health:'健康与体质'
};
const AUX_TAG = {
  '文昌':'文才文书','文曲':'才艺口才','左辅':'贵人助力','右弼':'贵人扶携','天魁':'长辈贵人',
  '天钺':'贵人提携','擎羊':'竞争压力','陀罗':'拖延纠缠','火星':'急躁突发','铃星':'暗火烦扰',
  '地空':'想法多于行动','地劫':'破耗流失','天刑':'自律刑伤','天姚':'桃花人缘',
  '破碎':'波折损耗','天马':'奔波走动','禄存':'财禄稳定'
};

// 星曜领域短语（大限/事业/财运/感情/健康用）
const SD = {
  '紫微': {character:'帝星坐守，气度宏大，天生主事', wealth:'善掌大财，格局大，不喜蝇头小利', career:'领导格局，宜管理、决策类岗位', love:'感情中占主导，配偶条件不俗', social:'天然聚人，众人以你为中心', family:'家中话语权强，有担当家风', health:'注意脾胃与压力带来的毛病'},
  '天机': {character:'聪慧善谋，心思灵巧多变', wealth:'财靠头脑，宜策划、中介、智囊类生财', career:'宜企划、技术、咨询，以动脑取胜', love:'择偶重精神交流，爱聪明人', social:'交际灵活，朋友圈多智囊型朋友', family:'与家人相处多心思，需多点耐心', health:'思虑过度易失眠，注意肝胆'},
  '太阳': {character:'热情光明，精力旺盛，说做就做', wealth:'财来自名声与人脉，越亮相越旺', career:'宜公众事务、管理、传播类行业', love:'感情坦荡主动，是付出型', social:'朋友圈广，是聚会里的光源', family:'关照家人，家里有担当', health:'心血管、眼睛、血压要多留意'},
  '武曲': {character:'果决刚毅，执行力强，说一不二', wealth:'财星入位，善理财聚财，手头不空', career:'宜金融、技术、实业等硬核行业', love:'感情务实少浪漫，行动代替情话', social:'交友重义气，直来直去', family:'持家有方，对家人管得实际', health:'注意呼吸道与筋骨劳损'},
  '天同': {character:'随和乐天，福气偏厚', wealth:'财运平顺，不贪快财反而稳', career:'宜氛围轻松、福利稳定的行业', love:'感情温和甜蜜，享受陪伴', social:'人缘极好，谁都愿意亲近', family:'家庭氛围温馨，恋家顾家', health:'注意发福、代谢与情绪化饮食'},
  '廉贞': {character:'有原则有审美，外圆内方', wealth:'财求干净精致，不赚糊涂钱', career:'宜专业、法务、设计类，越专越值钱', love:'感情认真挑剔，爱恨分明', social:'朋友圈重质量不重数量', family:'对家人要求高，家里规矩感强', health:'注意气血、炎症与情绪郁结'},
  '天府': {character:'稳重大气，库星守成', wealth:'善积攒，财库稳，越老越厚', career:'宜管理、行政、资源整合', love:'感情求稳，重门当户对', social:'是朋友圈的定海针，人人信你', family:'家是重心，置产守业有道', health:'注意脾胃消化，不宜过胖'},
  '太阴': {character:'温柔细腻，内心丰盈', wealth:'财细水长流，善储蓄置产', career:'宜文教、艺术、后勤策应类', love:'感情深藏于心，重心灵契合', social:'温暖低调，知己型朋友', family:'顾家恋家，家宅缘分深', health:'注意阴虚、眼睛与睡眠'},
  '贪狼': {character:'多才多艺，好奇心与欲望旺盛', wealth:'财路广，应酬人缘皆可生财', career:'宜业务、市场、娱乐等开拓性行业', love:'桃花旺，感情多姿多彩', social:'应酬之王，饭局场上如鱼得水', family:'家庭观念偏淡，需刻意经营陪伴', health:'注意肝肾功能与生活节制'},
  '巨门': {character:'善辩好究，思辨力强', wealth:'财靠口才与专业深度', career:'宜法律、教培、传播、销售表达类', love:'感情里爱讲理，少争辩多体谅', social:'言语犀利，损友益友分明', family:'与家人易有口角，聚少离多之象', health:'注意口腔、肠胃与神经紧张'},
  '天相': {character:'稳重可靠，天生协调者', wealth:'财稳，善管钱，不冒无谓风险', career:'宜辅佐幕僚、行政、协调类岗位', love:'感情认真负责，一诺千金', social:'场面上的润滑剂，口碑极好', family:'孝顺顾家，是家中支柱', health:'注意淋巴、皮肤与饮食规律'},
  '天梁': {character:'老成持重，荫庇之星', wealth:'财来得慢但稳，多贵人带财', career:'宜教育、医疗、监察、顾问类', love:'感情成熟，像长辈般照顾对方', social:'常做别人的主心骨与和事佬', family:'与父母缘分厚，家中长者缘', health:'注意脾胃、骨骼与慢性小疾'},
  '七杀': {character:'冲劲十足，敢闯敢拼', wealth:'财在开拓，越拼越有，忌投机', career:'宜创业、销售、攻坚型行业', love:'感情来得快且烈，需收敛脾气', social:'朋友遍天下，聚散皆快', family:'与家人聚少离多，独立早', health:'注意外伤、筋骨与过度劳累'},
  '破军': {character:'先破后立，敢为天下先', wealth:'财起大落，忌赌博式投机', career:'宜开创、变革、新兴行业', love:'感情经历起伏，破而后立', social:'不走寻常路，圈子换得快', family:'早年离家发展的信息明显', health:'注意耗损性疾病与意外磕碰'}
};

const STAR_TEXT = {
  '紫微': ['帝星临命', '天生自带气场，喜欢做主、不甘居人下，天生具备领导与统筹的气质'],
  '天机': ['智多星临命', '头脑灵活、点子极多，善于谋划与分析，适合动脑多于卖力气的路子'],
  '太阳': ['光热之星临命', '热情外放、乐于助人，说干就干，人缘常来自你的坦荡与付出'],
  '武曲': ['财星临命', '执行力强、务实重果，天生对钱和资源敏感，是实干派的命'],
  '天同': ['福星临命', '性情随和、知足常乐，一生福气偏厚，擅于把日子过得舒服'],
  '廉贞': ['囚星临命', '外圆内方，有原则也有审美，认真起来六亲不认，是清冷的理想主义者'],
  '天府': ['库星临命', '稳重大气、胸有城府，善于积累与管理，是能守住局面的掌舵型命格'],
  '太阴': ['月华临命', '温柔细腻、共情力强，重视内在与私密，是安静而有力量的命'],
  '贪狼': ['欲望之星临命', '多才多艺、好奇心旺盛，人生副本很多，乐趣与成就都来自探索'],
  '巨门': ['口舌之星临命', '口才出众、爱钻研真相，适合表达、研究类的工作，凡事先问个明白'],
  '天相': ['印星临命', '稳重可靠、天生协调者，习惯把事情安排妥帖，是值得托付的命'],
  '天梁': ['荫星临命', '老成持重、爱照顾人，自带长辈缘与贵人运，遇事常能逢凶化吉'],
  '七杀': ['将星临命', '冲劲十足、敢闯敢拼，人生偏好硬仗，成就多在开拓中得来'],
  '破军': ['耗星临命', '先破后立、不走寻常路，敢为天下先，人生转折即转机']
};

/** 公历年份 -> { gan, zhi, label }，如 2026 -> { gan:'丙', zhi:'午', label:'丙午' } */
function ganzhiOfYear(year) {
  const idx = ((year - 4) % 10 + 10) % 10;
  const zidx = ((year - 4) % 12 + 12) % 12;
  const gan = STEMS[idx], zhi = BRANCHES[zidx];
  return { gan, zhi, label: gan + zhi };
}

function allStarNames(p) {
  return p.majorStars.concat(p.minorStars, p.adjectiveStars).map(x => x.name);
}
/** 含四化的星曜（主星 + 辅星，避免漏掉文昌/文曲/左辅/右弼等辅星四化） */
function starsWithMutagen(p) {
  return p.majorStars.concat(p.minorStars || []).filter(x => x && x.mutagen);
}
function findOpposite(chart, palace) {
  const ob = OPPOSITE[palace.earthlyBranch];
  return chart.palaces.find(x => x.earthlyBranch === ob);
}
function governShort(TIANJI, n) {
  return PALACE_SHORT[n] || (TIANJI.palaceGovern[n] || '').split('、')[0];
}

/** 格局检测：返回命盘符合的格局 key 数组 */
function detectPatterns(chart) {
  const ming = chart.palaces.find(p => p.name === '命宫');
  const bi = BRANCHES.indexOf(ming.earthlyBranch);
  const prev = chart.palaces.find(p => p.earthlyBranch === BRANCHES[(bi + 11) % 12]);
  const next = chart.palaces.find(p => p.earthlyBranch === BRANCHES[(bi + 1) % 12]);
  const has = (p, n) => p.majorStars.some(x => x.name === n);
  const sideHas = names => allStarNames(prev).some(n => names.includes(n)) && allStarNames(next).some(n => names.includes(n));
  const sf = [0, 4, 8, 6].map(o => chart.palaces.find(p => p.earthlyBranch === BRANCHES[(bi + o) % 12]));
  const sfNames = sf.flatMap(p => p.majorStars.map(x => x.name));
  const out = [];
  if (sideHas(['太阳','太阴'])) out.push('rijue');
  if (sideHas(['紫微','天府'])) out.push('zifu');
  if (sideHas(['天魁','天钺'])) out.push('kuiyue');
  if (sideHas(['擎羊','陀罗'])) out.push('yangtuo');
  const sun = ming.majorStars.find(x => x.name === '太阳');
  const ju = ming.majorStars.find(x => x.name === '巨门');
  if (sun && ju && (BR_RANK[sun.brightness] ?? 2) >= 5 && (BR_RANK[ju.brightness] ?? 2) >= 5) out.push('juri');
  // 雄宿朝元：廉贞「独守」寅/申命宫
  if (ming.majorStars.length === 1 && has(ming,'廉贞') && ['寅','申'].includes(ming.earthlyBranch)) out.push('xiongsu');
  if (has(ming,'太阴') && ming.earthlyBranch === '亥') out.push('yuelang');
  if (has(ming,'太阳') && ming.earthlyBranch === '卯') out.push('rizhao');
  const hai = chart.palaces.find(p => p.earthlyBranch === '亥');
  const mao = chart.palaces.find(p => p.earthlyBranch === '卯');
  if (ming.earthlyBranch === '未' && has(hai,'太阴') && has(mao,'太阳')) out.push('mingzhu');
  if (sfNames.includes('武曲') && sfNames.includes('破军')) out.push('jiangxing');
  const luPalaces = sf.concat([chart.palaces.find(p => p.name === '财帛')]);
  if (luPalaces.some(p => (allStarNames(p).includes('禄存') || starsWithMutagen(p).some(x => x.mutagen === '禄')) && allStarNames(p).includes('天马'))) out.push('luma');
  if (['天机','太阴','天同','天梁'].every(n => sfNames.includes(n))) out.push('jiyue');
  if (ming.majorStars.some(x => ['太阳','太阴'].includes(x.name) && (BR_RANK[x.brightness] ?? 2) <= 1)) out.push('fanbei');
  if (sf.some(p => {
    const lz = p.majorStars.find(x => x.name === '廉贞');
    const tl = p.majorStars.find(x => x.name === '贪狼');
    return lz && tl && (BR_RANK[lz.brightness] ?? 2) <= 1 && (BR_RANK[tl.brightness] ?? 2) <= 1;
  })) out.push('bankong');
  if (['辰','戌'].includes(ming.earthlyBranch)) out.push('tianluo');
  return out;
}

/**
 * 流月概要（共享纯逻辑）：返回某年十二个月的结构化断语。
 * 传统流月以流年地支起正月，按月支顺行；每月看该宫星曜与四化（含辅星四化）。
 * @param {object} chart  iztro 命盘
 * @param {number} year   流年公历年份
 * @returns {Array<{month:number,branch:string,palace:string,stars:string[],tone:string}>}
 */
function monthlyOutline(chart, year) {
  const yIdx = ((year - 4) % 12 + 12) % 12;   // 流年地支索引（子=0）
  const monthBranch = m => BRANCHES[(yIdx + m - 1) % 12]; // 正月从流年支起
  const out = [];
  for (let m = 1; m <= 12; m++) {
    const branch = monthBranch(m);
    const palace = chart.palaces.find(p => p.earthlyBranch === branch);
    const stars = palace.majorStars.map(s => s.name);
    const hasJi = starsWithMutagen(palace).some(s => s.mutagen === '忌');
    const bright = palace.majorStars.some(s => ['庙','旺'].includes(s.brightness));
    const badAux = palace.minorStars.concat(palace.adjectiveStars).some(s => BAD_AUX.includes(s.name));
    const tone = hasJi ? '忌' : (bright && !badAux ? '顺' : (badAux ? '波' : '平'));
    out.push({ month: m, branch, palace: palace.name, stars, tone });
  }
  return out;
}

/** 每日幸运签（网站与小程序共用），按完整日期 YYYY-MM-DD 与姓名+生日变化 */
function dailyLuck(seedStr, date) {
  const d = date || new Date();
  const dayKey = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const full = (seedStr || 'A') + '|' + dayKey;
  let h = 0;
  for (const ch of full) h = (h * 31 + ch.codePointAt(0)) | 0;
  const seed = Math.abs(h);
  const yi = ['早起','规划','社交','运动','学习','整理','表达','复盘'][seed % 8];
  const ji = ['拖延','冲动消费','熬夜','口舌之争','多想少做'][seed % 5];
  const color = ['金色','青色','白色','红色','黄色','蓝色'][seed % 6];
  const num = seed % 9 + 1;
  return '今日宜' + yi + '，忌' + ji + '；幸运色：' + color + '，幸运数字：' + num + '。';
}

const api = {
  BRANCHES, STEMS, BR_RANK, OPPOSITE, GOOD_AUX, BAD_AUX,
  PALACE_SHORT, DOMAIN_OF, DOMAIN_WORD, AUX_TAG, SD, STAR_TEXT,
  ganzhiOfYear, allStarNames, starsWithMutagen, findOpposite, governShort, detectPatterns, monthlyOutline, dailyLuck
};

return api;
});
