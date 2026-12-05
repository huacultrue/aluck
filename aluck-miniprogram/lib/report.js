// 报告生成（输出内联样式 HTML，供 rich-text 渲染）
const T = require('./knowledge.js');
const BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const BR_RANK = {'庙':6,'旺':5,'得':4,'利':3,'平':2,'不':1,'陷':0};
const OPPOSITE = {'子':'午','午':'子','丑':'未','未':'丑','寅':'申','申':'寅','卯':'酉','酉':'卯','辰':'戌','戌':'辰','巳':'亥','亥':'巳'};
const GOOD_AUX = ['左辅','右弼','天魁','天钺','文昌','文曲','禄存'];
const BAD_AUX = ['擎羊','陀罗','火星','铃星','地空','地劫'];
const PALACE_SHORT = {'命宫':'性格与底色','兄弟':'手足与合伙缘','夫妻':'婚姻与亲密关系','子女':'子女与晚辈缘','财帛':'财运与赚钱方式','疾厄':'体质与内耗','迁移':'外出与异地运','仆役':'朋友圈与合作对象','官禄':'事业与社会舞台','田宅':'家宅与不动产','福德':'心态与福气','父母':'长辈与贵人缘'};
const DOMAIN_OF = {'命宫':'character','福德':'character','财帛':'wealth','田宅':'wealth','官禄':'career','迁移':'career','夫妻':'love','子女':'family','父母':'family','兄弟':'social','仆役':'social','疾厄':'health'};
const DOMAIN_WORD = {character:'性格与格局', wealth:'财富与资产', career:'事业与发展', love:'感情与婚姻', social:'人际与贵人', family:'家庭与亲人', health:'健康与体质'};
const AUX_TAG = {'文昌':'文才文书','文曲':'才艺口才','左辅':'贵人助力','右弼':'贵人扶携','天魁':'长辈贵人','天钺':'贵人提携','擎羊':'竞争压力','陀罗':'拖延纠缠','火星':'急躁突发','铃星':'暗火烦扰','地空':'想法多于行动','地劫':'破耗流失','天刑':'自律刑伤','天姚':'桃花人缘','破碎':'波折损耗','天马':'奔波走动','禄存':'财禄稳定'};
const SD = {
  '紫微': {character:'帝星坐守，气度宏大，天生主事', wealth:'善掌大财，格局大，不喜蝇头小利', career:'领导格局，宜管理、决策类岗位', love:'感情中占主导，配偶条件不俗'},
  '天机': {character:'聪慧善谋，心思灵巧多变', wealth:'财靠头脑，宜策划、中介、智囊类生财', career:'宜企划、技术、咨询，以动脑取胜', love:'择偶重精神交流，爱聪明人'},
  '太阳': {character:'热情光明，精力旺盛，说做就做', wealth:'财来自名声与人脉，越亮相越旺', career:'宜公众事务、管理、传播类行业', love:'感情坦荡主动，是付出型'},
  '武曲': {character:'果决刚毅，执行力强，说一不二', wealth:'财星入位，善理财聚财，手头不空', career:'宜金融、技术、实业等硬核行业', love:'感情务实少浪漫，行动代替情话'},
  '天同': {character:'随和乐天，福气偏厚', wealth:'财运平顺，不贪快财反而稳', career:'宜氛围轻松、福利稳定的行业', love:'感情温和甜蜜，享受陪伴'},
  '廉贞': {character:'有原则有审美，外圆内方', wealth:'财求干净精致，不赚糊涂钱', career:'宜专业、法务、设计类，越专越值钱', love:'感情认真挑剔，爱恨分明'},
  '天府': {character:'稳重大气，库星守成', wealth:'善积攒，财库稳，越老越厚', career:'宜管理、行政、资源整合', love:'感情求稳，重门当户对'},
  '太阴': {character:'温柔细腻，内心丰盈', wealth:'财细水长流，善储蓄置产', career:'宜文教、艺术、后勤策应类', love:'感情深藏于心，重心灵契合'},
  '贪狼': {character:'多才多艺，好奇心与欲望旺盛', wealth:'财路广，应酬人缘皆可生财', career:'宜业务、市场、娱乐等开拓性行业', love:'桃花旺，感情多姿多彩'},
  '巨门': {character:'善辩好究，思辨力强', wealth:'财靠口才与专业深度', career:'宜法律、教培、传播、销售表达类', love:'感情里爱讲理，少争辩多体谅'},
  '天相': {character:'稳重可靠，天生协调者', wealth:'财稳，善管钱，不冒无谓风险', career:'宜辅佐幕僚、行政、协调类岗位', love:'感情认真负责，一诺千金'},
  '天梁': {character:'老成持重，荫庇之星', wealth:'财来得慢但稳，多贵人带财', career:'宜教育、医疗、监察、顾问类', love:'感情成熟，像长辈般照顾对方'},
  '七杀': {character:'冲劲十足，敢闯敢拼', wealth:'财在开拓，越拼越有，忌投机', career:'宜创业、销售、攻坚型行业', love:'感情来得快且烈，需收敛脾气'},
  '破军': {character:'先破后立，敢为天下先', wealth:'财起大落，忌赌博式投机', career:'宜开创、变革、新兴行业', love:'感情经历起伏，破而后立'}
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

// 内联样式表
const S = {
  sec: 'font-size:17px;letter-spacing:3px;color:#8a6508;margin:26px 0 12px;text-align:center;font-weight:600;',
  card: 'border:1px solid #e6dcc8;border-radius:10px;padding:12px 14px;margin-bottom:10px;background:#ffffff;',
  h4: 'font-size:15px;font-weight:600;margin-bottom:4px;color:#2b2620;',
  small: 'font-size:12px;color:#6b6255;margin-left:6px;font-weight:400;',
  tag: 'font-size:11px;color:#8a6508;border:1px solid #e6dcc8;border-radius:4px;padding:0 6px;margin-left:6px;',
  chips: 'margin:4px 0 8px;',
  chip: 'display:inline-block;background:#efe7d6;border-radius:4px;padding:0 6px;margin:1px 2px;font-size:12px;color:#2b2620;',
  mut: 'color:#b03a2e;',
  p: 'font-size:14px;margin:0 0 6px;line-height:1.75;color:#2b2620;',
  frame: 'font-size:13px;color:#6b6255;margin:0 0 6px;line-height:1.7;',
  pros: 'font-size:13px;color:#2e7d32;background:#f1f8f1;border-radius:6px;padding:6px 10px;margin:0 0 6px;line-height:1.7;',
  cons: 'font-size:13px;color:#b0562e;background:#fdf3ec;border-radius:6px;padding:6px 10px;margin:0 0 6px;line-height:1.7;',
  note: 'font-size:13px;color:#6b6255;background:#faf6ee;border-left:3px solid #b8860b;padding:8px 10px;border-radius:0 6px 6px 0;margin:6px 0 0;line-height:1.7;',
  mine: 'font-size:13px;color:#6b6255;background:#f6f2e8;border-radius:4px;padding:2px 8px;display:inline-block;margin-top:4px;',
  synth: 'border:1px solid #e6dcc8;border-left:3px solid #b8860b;border-radius:8px;padding:10px 14px;margin-bottom:10px;background:#ffffff;',
  synthH: 'font-size:14px;color:#8a6508;font-weight:600;margin-bottom:4px;',
  patJ: 'border:1px solid #e6dcc8;border-left:3px solid #2e7d32;border-radius:10px;padding:12px 14px;margin-bottom:10px;background:#ffffff;',
  patX: 'border:1px solid #e6dcc8;border-left:3px solid #b03a2e;border-radius:10px;padding:12px 14px;margin-bottom:10px;background:#ffffff;',
  badgeJ: 'font-size:11px;background:#e3f2e3;color:#2e7d32;border-radius:4px;padding:0 6px;margin-left:8px;',
  badgeX: 'font-size:11px;background:#fbe9e7;color:#b03a2e;border-radius:4px;padding:0 6px;margin-left:8px;',
  decWrap: 'margin-bottom:10px;',
  dec: 'border:1px solid #e6dcc8;border-radius:10px;padding:10px 12px;background:#ffffff;margin-bottom:8px;',
  decNow: 'border:2px solid #b8860b;border-radius:10px;padding:10px 12px;background:#fffaf0;margin-bottom:8px;',
  decR: 'font-size:14px;font-weight:600;color:#2b2620;',
  decP: 'font-size:12px;color:#6b6255;margin-left:6px;font-weight:400;',
  nowTag: 'font-size:11px;background:#b8860b;color:#ffffff;border-radius:4px;padding:0 6px;margin-left:6px;',
  decLine: 'font-size:12px;color:#6b6255;margin-top:2px;',
  sumBox: 'border:2px solid #b8860b;border-radius:12px;padding:18px;background:#fffaf0;margin-top:16px;',
  sumH: 'font-size:18px;letter-spacing:3px;color:#8a6508;text-align:center;margin-bottom:14px;font-weight:600;',
  sumL: 'font-size:13px;color:#8a6508;font-weight:600;margin-bottom:4px;',
  sumT: 'font-size:14px;color:#2b2620;line-height:1.9;margin-bottom:14px;',
  piyu: 'font-size:15px;line-height:2;color:#2b2620;border-top:1px dashed #e6dcc8;padding-top:14px;margin-top:6px;'
};

function palaceName(n){ return n === '命宫' ? '命宫' : n + '宫'; }
function brightLabel(b){ return ({'庙':'庙','旺':'旺','得':'利','利':'利','平':'平','不':'陷','陷':'陷'})[b] || '平'; }
function governShort(n){ return PALACE_SHORT[n] || (T.palaceGovern[n] || '').split('、')[0]; }
function allStarNames(p){ return p.majorStars.concat(p.minorStars, p.adjectiveStars).map(x => x.name); }
function findOpposite(chart, palace){
  const ob = OPPOSITE[palace.earthlyBranch];
  return chart.palaces.find(x => x.earthlyBranch === ob);
}
function chip(s){
  let t = s.name + (s.brightness ? '·' + s.brightness : '');
  if (s.mutagen) t += '<span style="' + S.mut + '">(' + s.mutagen + ')</span>';
  return '<span style="' + S.chip + '">' + t + '</span>';
}
function chipsRow(p){
  let c = p.majorStars.map(chip).join('') + p.minorStars.map(chip).join('');
  if (!p.majorStars.length) c += '<span style="' + S.chip + '">空宫</span>';
  return '<div style="' + S.chips + '">' + c + '</div>';
}
function starParagraph(s, p){
  const nature = T.starNature[s.name] || '';
  const bl = brightLabel(s.brightness);
  let txt = '<b>' + s.name + '</b>（' + (s.brightness || '平') + '）：' + nature + '。' + T.brightText[bl] + '。';
  const note = T.starPalaceNote[s.name + '|' + p.name];
  if (note) txt += note;
  else txt += '它落到你的' + palaceName(p.name) + '，意味着这份特质直接作用在「' + governShort(p.name) + '」这块。';
  if (s.mutagen) txt += T.mutText[s.mutagen];
  const minedB = T.starBright && T.starBright[s.name];
  let mine = '';
  if (minedB){
    const mainLine = minedB['庙旺'] || minedB['落陷'];
    let extra = '';
    if (bl === '陷' && minedB['落陷'] && minedB['落陷'] !== mainLine) extra = '落陷时：' + minedB['落陷'];
    mine = '<div style="' + S.mine + '">数据集断：' + mainLine + (extra ? '；' + extra : '') + '</div>';
  }
  return '<p style="' + S.p + '">' + txt + mine + '</p>';
}
function prosCons(p){
  const pros = [], cons = [];
  p.majorStars.forEach(s => {
    const bl = brightLabel(s.brightness);
    if (bl === '庙' || bl === '旺') pros.push(s.name + '得地（' + s.brightness + '），发挥稳');
    if (bl === '陷') cons.push(s.name + '落陷，负面特质易被放大');
    if (s.mutagen === '禄') pros.push(s.name + '化禄，这块路比较好走');
    if (s.mutagen === '权') pros.push(s.name + '化权，这块你能拿主导');
    if (s.mutagen === '科') pros.push(s.name + '化科，这块带名声与贵人');
    if (s.mutagen === '忌') cons.push(s.name + '化忌，这块是你的执念功课');
  });
  p.minorStars.concat(p.adjectiveStars).forEach(s => {
    if (GOOD_AUX.indexOf(s.name) >= 0) pros.push(s.name + '来帮，有贵人助力');
    if (BAD_AUX.indexOf(s.name) >= 0) cons.push(s.name + '干扰，带波动与消耗');
  });
  let html = '';
  if (pros.length) html += '<p style="' + S.pros + '">✅ 优势：' + pros.join('；') + '。</p>';
  if (cons.length) html += '<p style="' + S.cons + '">⚠️ 短板：' + cons.join('；') + '。</p>';
  return html;
}
function palaceClosing(p){
  const g = governShort(p.name);
  const hasJi = p.majorStars.some(s => s.mutagen === '忌');
  const bright = p.majorStars.filter(s => s.brightness === '庙' || s.brightness === '旺').length;
  const allXian = p.majorStars.length && p.majorStars.every(s => s.brightness === '不' || s.brightness === '陷');
  const badAux = p.minorStars.concat(p.adjectiveStars).filter(s => BAD_AUX.indexOf(s.name) >= 0).length;
  if (!p.majorStars.length) return '一句话总结：你这宫没有主星，「' + g + '」这块很大程度受环境与对宫影响，可塑性强，选对圈子尤其重要。';
  if (hasJi) return '一句话总结：你这宫有化忌坐守，「' + g + '」是你最放不下的功课——踩坑比别人多，但想通了成长也比别人快。';
  if (allXian) return '一句话总结：你这宫主星落陷，「' + g + '」这块容易消耗你，要多花心思经营，别硬扛。';
  if (bright && !badAux) return '一句话总结：你这宫配置不错，「' + g + '」是你的加分项，顺势而为容易出成果。';
  if (bright && badAux) return '一句话总结：你这宫底子好但带煞星干扰，「' + g + '」有机会也有折腾，成事需多一分耐心。';
  return '一句话总结：你这宫配置中等，「' + g + '」这块更看你后天经营，星曜只给底色。';
}
function palaceDetailCard(p, chart){
  const tags = (p.isBodyPalace ? '<span style="' + S.tag + '">身宫</span>' : '') + (p.isOriginalPalace ? '<span style="' + S.tag + '">来因</span>' : '');
  let body = '<p style="' + S.frame + '">这宫管的是：' + T.palaceGovern[p.name] + '。</p>';
  if (p.majorStars.length){
    body += p.majorStars.map(s => starParagraph(s, p)).join('');
  } else {
    const opp = findOpposite(chart, p);
    body += '<p style="' + S.p + '">你这宫没有主星，借对宫（' + palaceName(opp.name) + '）的星来看：</p>';
    body += opp.majorStars.map(s => starParagraph(s, p)).join('');
  }
  body += prosCons(p);
  const aux = p.minorStars.concat(p.adjectiveStars).filter(s => AUX_TAG[s.name]);
  if (aux.length) body += '<p style="' + S.frame + '">辅弼杂曜：' + aux.map(s => s.name + '（' + AUX_TAG[s.name] + '）').join('、') + '。</p>';
  if (p.name === '疾厄' && T.organByBranch[p.earthlyBranch])
    body += '<p style="' + S.frame + '">子午流注参考：' + p.earthlyBranch + '宫对应「' + T.organByBranch[p.earthlyBranch] + '」，这块脏腑是你的先天敏感区。</p>';
  body += '<p style="' + S.note + '">' + palaceClosing(p) + '</p>';
  return '<div style="' + S.card + '"><div style="' + S.h4 + '">' + palaceName(p.name) + '<span style="' + S.small + '">' + p.heavenlyStem + p.earthlyBranch + '</span>' + tags + '</div>' + chipsRow(p) + body + '</div>';
}
function detectPatterns(chart){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const bi = BRANCHES.indexOf(ming.earthlyBranch);
  const prev = chart.palaces.find(p => p.earthlyBranch === BRANCHES[(bi+11)%12]);
  const next = chart.palaces.find(p => p.earthlyBranch === BRANCHES[(bi+1)%12]);
  const has = (p, n) => p.majorStars.some(x => x.name === n);
  const sideHas = names => allStarNames(prev).some(n => names.indexOf(n) >= 0) && allStarNames(next).some(n => names.indexOf(n) >= 0);
  const sf = [0,4,8,6].map(o => chart.palaces.find(p => p.earthlyBranch === BRANCHES[(bi+o)%12]));
  const sfNames = sf.map(p => p.majorStars.map(x => x.name)).reduce((a,b) => a.concat(b), []);
  const out = [];
  if (sideHas(['太阳','太阴'])) out.push('rijue');
  if (sideHas(['紫微','天府'])) out.push('zifu');
  if (sideHas(['天魁','天钺'])) out.push('kuiyue');
  if (sideHas(['擎羊','陀罗'])) out.push('yangtuo');
  const sun = ming.majorStars.find(x => x.name === '太阳');
  const ju = ming.majorStars.find(x => x.name === '巨门');
  if (sun && ju && (BR_RANK[sun.brightness] || 2) >= 5 && (BR_RANK[ju.brightness] || 2) >= 5) out.push('juri');
  if (has(ming,'廉贞') && (ming.earthlyBranch === '寅' || ming.earthlyBranch === '申')) out.push('xiongsu');
  if (has(ming,'太阴') && ming.earthlyBranch === '亥') out.push('yuelang');
  if (has(ming,'太阳') && ming.earthlyBranch === '卯') out.push('rizhao');
  const hai = chart.palaces.find(p => p.earthlyBranch === '亥');
  const mao = chart.palaces.find(p => p.earthlyBranch === '卯');
  if (ming.earthlyBranch === '未' && has(hai,'太阴') && has(mao,'太阳')) out.push('mingzhu');
  if (sfNames.indexOf('武曲') >= 0 && sfNames.indexOf('破军') >= 0) out.push('jiangxing');
  const luPalaces = sf.concat([chart.palaces.find(p => p.name === '财帛')]);
  if (luPalaces.some(p => (allStarNames(p).indexOf('禄存') >= 0 || p.majorStars.some(x => x.mutagen === '禄')) && allStarNames(p).indexOf('天马') >= 0)) out.push('luma');
  if (['天机','太阴','天同','天梁'].every(n => sfNames.indexOf(n) >= 0)) out.push('jiyue');
  if (ming.majorStars.some(x => (x.name === '太阳' || x.name === '太阴') && (BR_RANK[x.brightness] || 2) <= 1)) out.push('fanbei');
  if (sf.some(p => {
    const lz = p.majorStars.find(x => x.name === '廉贞');
    const tl = p.majorStars.find(x => x.name === '贪狼');
    return lz && tl && (BR_RANK[lz.brightness] || 2) <= 1 && (BR_RANK[tl.brightness] || 2) <= 1;
  })) out.push('bankong');
  if (ming.earthlyBranch === '辰' || ming.earthlyBranch === '戌') out.push('tianluo');
  return out;
}
function patternsBlock(chart){
  const keys = detectPatterns(chart);
  let html = '';
  if (!keys.length){
    html = '<div style="' + S.card + '"><p style="' + S.p + '">你的盘没有构成典型格局。格局是命里的「特例加成」——吉格要行运配合才兑现，凶格知命改命可化解。你的吉凶主要看十二宫星曜与四化，下面逐宫讲。</p></div>';
  } else {
    html = keys.map(k => {
      const p = T.patterns[k];
      return '<div style="' + (p.type === '吉' ? S.patJ : S.patX) + '"><div style="' + S.h4 + '">' + p.name
        + '<span style="' + (p.type === '吉' ? S.badgeJ : S.badgeX) + '">' + p.type + '格</span></div>'
        + '<p style="' + S.frame + '">' + p.desc + '</p></div>';
    }).join('');
  }
  return html;
}
function sihuaBlock(chart){
  let html = '<p style="' + S.frame + ';text-align:center;margin-bottom:10px">生年四化是你全盘的「主线剧情」：禄是顺遂处，权是掌控处，科是名声处，忌是功课处。</p>';
  ['禄','权','科','忌'].forEach(k => {
    const spots = [];
    chart.palaces.forEach(p => p.majorStars.forEach(x => { if (x.mutagen === k) spots.push(x.name + '（' + palaceName(p.name) + '）'); }));
    const body = spots.length
      ? spots.map(s => '<b>' + s + '化' + k + '</b>：' + T.mutText[k]).join(' ')
      : '本盘命宫主星无化' + k + '，这条线在你盘上不突出。';
    html += '<div style="' + S.synth + '"><div style="' + S.synthH + '">化' + k + '</div><p style="' + S.p + '">' + body + '</p></div>';
  });
  return html;
}
function decadalBlock(chart, birthYear){
  const nowAge = new Date().getFullYear() - birthYear + 1;
  const list = chart.palaces.slice().sort((a,b) => a.decadal.range[0] - b.decadal.range[0]);
  const current = list.find(p => nowAge >= p.decadal.range[0] && nowAge <= p.decadal.range[1]);
  let html = '<div style="' + S.decWrap + '">';
  html += list.map(p => {
    const isNow = current === p;
    return '<div style="' + (isNow ? S.decNow : S.dec) + '">'
      + '<div style="' + S.decR + '">' + p.decadal.range[0] + '–' + p.decadal.range[1] + '岁'
      + '<span style="' + S.decP + '">' + palaceName(p.name) + '大限</span>'
      + (isNow ? '<span style="' + S.nowTag + '">现行</span>' : '') + '</div>'
      + '<div style="' + S.chips + '">' + (p.majorStars.map(chip).join('') || '<span style="' + S.chip + '">空宫</span>') + '</div>'
      + '<div style="' + S.decLine + '">主题：' + DOMAIN_WORD[DOMAIN_OF[p.name]] + '</div></div>';
  }).join('');
  html += '</div>';
  if (current){
    const stars = current.majorStars.length ? current.majorStars : findOpposite(chart, current).majorStars;
    const pros = [], cons = [];
    current.majorStars.forEach(s => {
      const bl = brightLabel(s.brightness);
      if (bl === '庙' || bl === '旺') pros.push(s.name + '得地，这十年' + governShort(current.name) + '顺势');
      if (bl === '陷') cons.push(s.name + '落陷，这十年' + governShort(current.name) + '费力');
      if (s.mutagen === '禄') pros.push(s.name + '化禄，这十年路好走、有甜头');
      if (s.mutagen === '权') pros.push(s.name + '化权，这十年你能拿主导权');
      if (s.mutagen === '科') pros.push(s.name + '化科，这十年名声与贵人运佳');
      if (s.mutagen === '忌') cons.push(s.name + '化忌，这十年' + governShort(current.name) + '是修炼功课');
    });
    current.minorStars.concat(current.adjectiveStars).forEach(s => {
      if (GOOD_AUX.indexOf(s.name) >= 0) pros.push(s.name + '照限，有贵人帮');
      if (BAD_AUX.indexOf(s.name) >= 0) cons.push(s.name + '入限，多波动消耗');
    });
    html += '<div style="' + S.synth + '"><div style="' + S.synthH + '">你当下的大限：' + current.decadal.range[0] + '–' + current.decadal.range[1] + '岁 · ' + palaceName(current.name) + '（现年虚岁' + nowAge + '）</div>'
      + '<p style="' + S.p + '">这十年你的重心在「' + T.palaceGovern[current.name] + '」。'
      + (stars.length ? stars.map(s => (T.starPalaceNote[s.name + '|' + current.name] || (T.starNature[s.name] || '')) + '。').join('') : '本限无主星，走势借对宫星曜。') + '</p>'
      + (pros.length ? '<p style="' + S.pros + '">✅ 这十年的助力：' + pros.join('；') + '。</p>' : '')
      + (cons.length ? '<p style="' + S.cons + '">⚠️ 这十年的隐患：' + cons.join('；') + '。</p>' : '')
      + '</div>';
  }
  return html;
}
function adviceBlock(chart){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const guanlu = chart.palaces.find(p => p.name === '官禄');
  const caibo = chart.palaces.find(p => p.name === '财帛');
  const suit = [], avoid = [];
  ming.majorStars.forEach(s => { if (SD[s.name] && suit.indexOf(SD[s.name].career) < 0) suit.push(SD[s.name].career); });
  guanlu.majorStars.forEach(s => { if (SD[s.name] && suit.indexOf(SD[s.name].career) < 0) suit.push(SD[s.name].career); });
  if (caibo.majorStars.some(s => ['太阴','天府','武曲'].indexOf(s.name) >= 0) || allStarNames(caibo).indexOf('禄存') >= 0)
    suit.push('长线积累型财路：储蓄、置产、稳健理财，慢慢滚雪球');
  if (ming.majorStars.some(s => ['天机','天梁','巨门'].indexOf(s.name) >= 0))
    suit.push('研究、分析、专业壁垒型工作，靠认知和口碑吃饭');
  if (caibo.majorStars.some(s => ['破军','七杀','贪狼'].indexOf(s.name) >= 0) || caibo.majorStars.some(s => s.mutagen === '忌'))
    avoid.push('短期投机、高杠杆博弈、听消息跟风重仓');
  if (allStarNames(caibo).some(n => BAD_AUX.indexOf(n) >= 0 && (n === '地空' || n === '地劫')))
    avoid.push('重资产押注与冲动消费，财库有漏要先堵漏');
  const juJi = chart.palaces.find(p => p.majorStars.some(s => s.name === '巨门' && s.mutagen === '忌'));
  if (juJi) avoid.push('与人争辩、管不住口舌——' + palaceName(juJi.name) + '的巨门化忌最怕祸从口出');
  const jiE = chart.palaces.find(p => p.name === '疾厄' && p.majorStars.some(s => s.mutagen === '忌'));
  if (jiE) avoid.push('熬夜、生闷气、情绪内耗——你的身体账都记在' + palaceName(jiE.name) + '的化忌上');
  const puSha = chart.palaces.find(p => p.name === '仆役' && p.minorStars.concat(p.adjectiveStars).some(s => BAD_AUX.indexOf(s.name) >= 0));
  if (puSha) avoid.push('与朋友合伙做生意、借贷担保——外人圈带煞，利益面前易翻脸');
  if (ming.majorStars.some(s => s.mutagen === '忌')) avoid.push('在执念上死磕——命宫化忌处越想抓紧越容易漏，学会换赛道');
  if (!avoid.length) avoid.push('暂无明显大坑，但仍忌贪快、忌赌性，稳字当头');
  return '<div style="' + S.synth + '"><div style="' + S.synthH + '">✅ 适合你的方向</div>' + suit.slice(0,4).map(s => '<p style="' + S.p + '">· ' + s + '</p>').join('') + '</div>'
    + '<div style="' + S.synth + '"><div style="' + S.synthH + '">❌ 尽量避开</div>' + avoid.slice(0,5).map(s => '<p style="' + S.p + '">· ' + s + '</p>').join('') + '</div>';
}
function loveBlock(chart){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const fq = chart.palaces.find(p => p.name === '夫妻');
  const mStars = ming.majorStars;
  const fStars = fq.majorStars.length ? fq.majorStars : findOpposite(chart, fq).majorStars;
  let txt = '你命宫' + (mStars.map(s => s.name).join('、') || '空宫') + '：' + (mStars.map(s => (SD[s.name] || {}).love || '').filter(Boolean).join('；') || '感情模式可塑性强') + '。';
  txt += '夫妻宫' + (fStars.map(s => s.name).join('、') || '空宫') + '，你容易被' + (fStars.map(s => (T.starNature[s.name] || '').split('、')[0]).filter(Boolean).join('、') || '随缘型') + '这类特质的人吸引；';
  txt += (fStars.map(s => (SD[s.name] || {}).love || '').filter(Boolean).join('；') || '感情模式随缘') + '。';
  const fqJi = fq.majorStars.some(s => s.mutagen === '忌');
  const fqSha = fq.minorStars.concat(fq.adjectiveStars).some(s => BAD_AUX.indexOf(s.name) >= 0);
  if (fqJi) txt += '夫妻宫带化忌：感情里最怕冷战和憋着不说，有事直接讲，别让对方猜。';
  else if (fqSha) txt += '夫妻宫带煞星：亲密关系易有摩擦与急脾气，给彼此留缓冲空间反而更长久。';
  else txt += '夫妻宫星曜平稳：感情底子不错，用心经营即可细水长流。';
  return '<div style="' + S.synth + '"><div style="' + S.synthH + '">感情小结</div><p style="' + S.p + '">' + txt + '</p></div>';
}
function yearlyBlock(chart){
  const nowY = new Date().getFullYear();
  let html = '';
  [nowY, nowY+1, nowY+2].forEach(y => {
    const branch = BRANCHES[(y - 4) % 12];
    const p = chart.palaces.find(x => x.earthlyBranch === branch);
    const stars = p.majorStars;
    const gan = ['庚','辛','壬','癸','甲','乙','丙','丁','戊','己'][(y - 4) % 10];
    let overall, money, caution, kw;
    if (stars.length){
      overall = stars.map(s => (T.starNature[s.name] || '') + '（' + (s.brightness || '平') + '）').join('；');
      money = stars.map(s => (SD[s.name] || {}).wealth || '').filter(Boolean).join('；');
      caution = stars.filter(s => s.mutagen === '忌' || brightLabel(s.brightness) === '陷')
        .map(s => s.name + (s.mutagen === '忌' ? '化忌发力，防执念内耗' : '落陷，防力不从心')).join('；');
      kw = stars.map(s => (T.starNature[s.name] || '').split('、')[0].replace(s.name, '')).join('、');
    } else {
      overall = '流年命宫空宫，借对宫星曜，这一年受环境影响大';
      money = '财运随环境起伏，宜守不宜攻';
      caution = '空宫之年忌自作主张，多听靠谱的人';
      kw = '顺势、借力';
    }
    const sha = p.minorStars.concat(p.adjectiveStars).filter(s => BAD_AUX.indexOf(s.name) >= 0);
    if (sha.length) caution += (caution ? '；' : '') + sha.map(s => s.name + '干扰，防突发波折').join('、');
    html += '<div style="' + S.synth + '"><div style="' + S.synthH + '">' + y + ' ' + gan + branch + '年 · 流年命宫在' + palaceName(p.name) + '</div>'
      + '<p style="' + S.p + '">整体：' + overall + '。</p>'
      + '<p style="' + S.p + '">财运：' + money + '。</p>'
      + '<p style="' + S.p + '">注意：' + (caution || '无明显大坑，稳扎稳打即可') + '。</p>'
      + '<p style="' + S.p + '">关键词：' + (kw || '稳') + '。</p></div>';
  });
  return html;
}
function summaryBlock(chart, birthYear, pats){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const bodyPalace = chart.palaces.find(p => p.isBodyPalace);
  const stars = ming.majorStars;
  const starNames = stars.length ? stars.map(s => s.name).join('、') : '空宫（借对宫星曜）';
  let zonglun = '此命' + chart.fiveElementsClass + '，命宫坐' + starNames;
  if (stars.length) zonglun += '（' + stars.map(s => s.name + (s.brightness ? s.brightness : '')).join('、') + '）';
  zonglun += '，命主' + chart.soul + '，身主' + chart.body + '。';
  zonglun += '身宫落在' + palaceName(bodyPalace.name) + '：这一生你的重心会围绕「' + governShort(bodyPalace.name) + '」展开，比较看重这块的落袋成果。';
  if (pats.length){
    const ji = pats.filter(k => T.patterns[k].type === '吉').map(k => T.patterns[k].name);
    const xiong = pats.filter(k => T.patterns[k].type === '凶').map(k => T.patterns[k].name);
    if (ji.length) zonglun += '命逢' + ji.join('、') + '，是先天加分项。';
    if (xiong.length) zonglun += '同时' + xiong.join('、') + '须留意——知命改命，趋吉避凶。';
  } else zonglun += '命盘未构成典型格局，一生走势以行运与四化为转移，灵活应对即可。';

  let xingge = '';
  if (stars.length){
    xingge = stars.map(s => T.starNature[s.name] || '').filter(Boolean).join('；') + '。';
    xingge += stars.map(s => {
      const bl = brightLabel(s.brightness);
      return s.name + (bl === '庙' || bl === '旺' ? '得地，这份特质发挥充分' : bl === '陷' ? '落陷，这份特质易走极端' : '力量中等，这份特质靠后天打磨');
    }).join('；') + '。';
  } else {
    const opp = findOpposite(chart, ming);
    xingge = '命宫空宫，性格可塑性强，借对宫' + (opp.majorStars.map(s => s.name).join('、') || '星曜') + '之力：' + (opp.majorStars.map(s => T.starNature[s.name] || '').filter(Boolean).join('；') || '随缘而化') + '。';
  }

  const nowAge = new Date().getFullYear() - birthYear + 1;
  const decList = chart.palaces.slice().sort((a,b) => a.decadal.range[0] - b.decadal.range[0]);
  const current = decList.find(p => nowAge >= p.decadal.range[0] && nowAge <= p.decadal.range[1]);
  const nextDec = decList.find(p => p.decadal.range[0] > nowAge);
  let dashi = '';
  if (current) dashi += '当前虚岁' + nowAge + '，正走' + palaceName(current.name) + '大限（' + current.decadal.range[0] + '–' + current.decadal.range[1] + '岁），重心在「' + governShort(current.name) + '」。';
  if (nextDec) dashi += nextDec.decadal.range[0] + '岁起转入' + palaceName(nextDec.name) + '大限，重心转向「' + governShort(nextDec.name) + '」，可提前布局。';
  const cg = chart.palaces.find(p => p.name === '官禄');
  const cb = chart.palaces.find(p => p.name === '财帛');
  const cgStars = cg.majorStars.length ? cg.majorStars : findOpposite(chart, cg).majorStars;
  const cbStars = cb.majorStars.length ? cb.majorStars : findOpposite(chart, cb).majorStars;
  dashi += '事业方面：' + (cgStars.map(s => (SD[s.name] || {}).career || '').filter(Boolean).join('；') || '方向随缘') + '；进财方面：' + (cbStars.map(s => (SD[s.name] || {}).wealth || '').filter(Boolean).join('；') || '财随缘') + '。';

  let piyu = '';
  if (stars.length){
    const isJi = stars.some(s => ['禄','权','科'].indexOf(s.mutagen) >= 0);
    const isJi4 = stars.some(s => s.mutagen === '忌');
    piyu += '你命宫' + stars.map(s => s.name).join('、');
    if (isJi) piyu += '逢化吉，先天根基稳，顺势而为多有助力';
    else if (isJi4) piyu += '逢化忌，执念所在即成长最快之处，越挫越勇';
    else piyu += '气机平顺，底色干净';
    piyu += '。';
  }
  piyu += '身宫在' + palaceName(bodyPalace.name) + '，后天发展重心在「' + governShort(bodyPalace.name) + '」，宜顺势而为。';
  const cgStar = cgStars[0], cbStar = cbStars[0];
  if (cgStar && SD[cgStar.name]) piyu += '事业方面' + SD[cgStar.name].career + '；';
  if (cbStar && SD[cbStar.name]) piyu += '进财方面' + SD[cbStar.name].wealth + '。';
  const allMut = [];
  chart.palaces.forEach(p => p.majorStars.forEach(x => { if (x.mutagen) allMut.push(x.mutagen + '（' + x.name + '在' + palaceName(p.name) + '）'); }));
  if (allMut.length) piyu += '你盘中' + allMut.join('、') + '——四化落点即一生吉凶开关：化禄处进益、化权处掌权、化科处成名、化忌处修行。';
  if (pats.length){
    const hasJi = pats.some(k => T.patterns[k].type === '吉');
    const hasXiong = pats.some(k => T.patterns[k].type === '凶');
    if (hasJi && !hasXiong) piyu += '命逢吉格，先天有余，切忌骄怠——格是底子，运是时机。';
    else if (hasXiong && !hasJi) piyu += '命逢凶格非绝路——知命改命，化被动为主动方为上策。';
    else piyu += '吉凶并存，一生起伏分明：顺境积蓄力量，逆境韬光养晦，方能转危为安。';
  }
  const fd = chart.palaces.find(p => p.name === '福德');
  if (fd.majorStars.some(s => s.mutagen === '忌')) piyu += '福德化忌，精神层面易累，养心重于养身，学会放下执念。';
  else if (fd.majorStars.length) piyu += '福德宫' + fd.majorStars.map(s => s.name).join('、') + '，精神世界' + ((SD[fd.majorStars[0].name] || {}).character || '') + '，内心有自留地。';
  piyu += '紫微斗数非宿命之学，而在知命顺势：命盘如地图，行路在人。愿你明己之长、知己之短，择善而从，一生平安顺遂。';

  return '<div style="' + S.sumBox + '"><div style="' + S.sumH + '">总 结 与 批 语</div>'
    + '<div style="' + S.sumL + '">命格总论</div><div style="' + S.sumT + '">' + zonglun + '</div>'
    + '<div style="' + S.sumL + '">性格特质</div><div style="' + S.sumT + '">' + xingge + '</div>'
    + '<div style="' + S.sumL + '">一生大势</div><div style="' + S.sumT + '">' + dashi + '</div>'
    + '<div style="' + S.sumL + ';text-align:center">批 语</div><div style="' + S.piyu + '">' + piyu + '</div></div>';
}

function buildReport(chart, birthYear){
  const pats = detectPatterns(chart);
  const palaceCards = chart.palaces.map(p => palaceDetailCard(p, chart));
  const half = Math.ceil(palaceCards.length / 2);
  const freeHtml1 = '<div style="' + S.sec + '">一 · 十二宫详批（上）</div>' + palaceCards.slice(0, half).join('');
  let free = '<div style="' + S.sec + '">一 · 十二宫详批（下）</div>' + palaceCards.slice(half).join('');
  free += '<div style="' + S.sec + '">二 · 格局鉴定</div>' + patternsBlock(chart);
  free += '<div style="' + S.sec + '">三 · 四化主线</div>' + sihuaBlock(chart);
  free += '<div style="' + S.sec + '">四 · 十年大限</div>' + decadalBlock(chart, birthYear);
  let paid = '<div style="' + S.sec + '">五 · 适合方向与避坑</div>' + adviceBlock(chart);
  paid += '<div style="' + S.sec + '">六 · 感情小结</div>' + loveBlock(chart);
  paid += '<div style="' + S.sec + '">七 · 流年简批</div>' + yearlyBlock(chart);
  paid += '<div style="' + S.sec + '">八 · 总结与批语</div>' + summaryBlock(chart, birthYear, pats);
  paid += glossaryBlock();
  return { freeHtml1: freeHtml1, freeHtml2: free, paidHtml: paid };
}


function glossaryBlock(){
  const items = [
    ['命宫','整张盘的核心，代表你的先天性格、底色和一生总格局。'],
    ['身宫','后天发展重心。命宫看「生来如何」，身宫看「这辈子往哪走」。'],
    ['主星','每宫的主要星曜（紫微、天同、武曲等14颗），决定这一宫的基本性质。'],
    ['庙·旺·利·平·陷','星曜的亮度等级。庙最强、陷最弱；利和平要靠自己努力才出效果。'],
    ['四化（禄权科忌）','化禄主顺遂进益，化权主掌控强势，化科主名声贵人，化忌主执念功课。落在哪个宫，哪个领域就被「通电」。'],
    ['三方四正','命宫、财帛、官禄加对宫组成的四宫联动，看格局与整体运势的重要参考。'],
    ['大限','十年一段的运程。每十年走一个宫位，决定这十年的主题与顺逆。'],
    ['流年','某一年的运程。流年命宫落在哪个宫，当年的氛围和主题就跟着走。'],
    ['格局','特定星曜组合形成的命盘特例，吉格加分、凶格提醒，都要行运配合才应验。'],
    ['命主/身主','命主看先天禀赋，身主看后天身心，是两张个人标签。'],
    ['五行局','水二局、金四局等，决定大限从几岁开始走，是整盘的节拍器。'],
    ['空宫','该宫无主星，借对宫星曜来论，可塑性强但更依赖环境机遇。'],
    ['辅弼杂曜','文昌文曲（才学）、左辅右弼（助力）、擎羊陀罗（压力）、地空地劫（消耗）等配角星。'],
    ['虚岁','出生即1岁、过年加1岁的传统计龄；大限流年都按虚岁推算。']
  ];
  let html = '<div style="' + S.sec + '">九 · 术语速查</div>';
  html += '<div style="' + S.frame + ';text-align:center;margin-bottom:14px">报告里的名词都可在此查到释义。</div>';
  html += items.map(it => '<div style="' + S.card + '"><div style="' + S.h4 + '">' + it[0] + '</div><p style="' + S.frame + '">' + it[1] + '</p></div>').join('');
  return html;
}

module.exports = { buildReport, detectPatterns, glossaryBlock, STAR_TEXT, SD, palaceName, brightLabel };
