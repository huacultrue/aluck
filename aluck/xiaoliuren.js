// ⚠️ 本文件由 scripts/build.js 从 shared/ 自动生成，请勿直接编辑
/**
 * 幸运A · 小六壬共享数据与纯逻辑（单一数据源）
 *
 * 由 scripts/build.js 分发到 aluck/xiaoliuren.js（window.ALuckXiaoliuren）
 * 与 aluck-miniprogram/lib/xiaoliuren.js（CommonJS）。请勿直接编辑生成文件。
 */
(function(root, factory){
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.ALuckXiaoliuren = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function(){

const SIX = [
  { name:'大安', tag:'吉', tagClass:'tag-ji', cls:'ji',
    general:'大安主大安大通，事有根基、平稳顺遂。得此课者宜稳推进，不宜贪快赌变，静中自有进展。',
    items:[
      ['求事','顺遂，有贵人扶持，按计划推进即可。'],
      ['财运','正财稳，无横财，落袋为安。'],
      ['婚姻感情','和睦可成，细水长流之象。'],
      ['疾病','无大碍，安心调养即愈。'],
      ['出行外出','平安顺利，宜行。'],
      ['失物','未真失，近处可寻回。']
    ],
    advice:'大安之时，求稳不求快：把该做的做扎实，结果自然来。' },
  { name:'留连', tag:'迟滞', tagClass:'tag-zhong', cls:'zhong',
    general:'留连主纠缠拖延，事反复、难一次定局。得此课者最忌心急烦躁，宜缓不宜急。',
    items:[
      ['求事','拖延反复，需多次跟进，短期难定。'],
      ['财运','回款慢，资金易被套，不宜追加。'],
      ['婚姻感情','纠缠拉锯，易冷战，多沟通少较劲。'],
      ['疾病','缠绵慢愈，宜耐心调养。'],
      ['出行外出','行程易改期延误，留余地。'],
      ['失物','一时难寻，过段时间方有消息。']
    ],
    advice:'留连之时，慢就是快：把每一步理清再走，急只会更乱。' },
  { name:'速喜', tag:'吉', tagClass:'tag-ji', cls:'ji',
    general:'速喜主喜讯将至、事速成。得此课者宜趁热打铁，当日之事当日办，机会不等人。',
    items:[
      ['求事','速成，有好消息，宜主动出击。'],
      ['财运','进财快，短线有利，见好就收。'],
      ['婚姻感情','缘分将至，宜表白、提亲、定事。'],
      ['疾病','遇医即愈，恢复快。'],
      ['出行外出','宜即刻动身，外出顺利。'],
      ['失物','未失，自回或有人告知。']
    ],
    advice:'速喜之时，趁热打铁：好时机不重来，该出手时就出手。' },
  { name:'赤口', tag:'凶', tagClass:'tag-xiong', cls:'xiong',
    general:'赤口主口舌争执、是非官非。得此课者谨防祸从口出，签约谈判易生分歧，宜守不宜攻。',
    items:[
      ['求事','易生争执，先厘清条款再谈。'],
      ['财运','防因口舌破财，合同文书细看。'],
      ['婚姻感情','易吵嘴，少争理多倾听。'],
      ['疾病','注意呼吸道、口腔、炎症上火。'],
      ['出行外出','外易起纷争，低调少言。'],
      ['失物','易因失物起纠纷，难完璧。']
    ],
    advice:'赤口之时，守口如瓶：少争一句理，多留一分余地，是非自散。' },
  { name:'小安', tag:'平吉', tagClass:'tag-zhong', cls:'zhong',
    general:'小安主小安小顺，事偏小不偏大。得此课者宜守成整理、做小不做大，不宜大动扩张。',
    items:[
      ['求事','小事顺，大事需再议，勿贪大。'],
      ['财运','小财不断，大财未到时机。'],
      ['婚姻感情','平稳温馨，缺火花但长久。'],
      ['疾病','小恙自愈，忌拖成大病。'],
      ['出行外出','短途吉，长途需周密计划。'],
      ['失物','未失，在家中或近处。']
    ],
    advice:'小安之时，守福知足：把小事做好，大机会随后就来。' },
  { name:'空亡', tag:'凶', tagClass:'tag-xiong', cls:'xiong',
    general:'空亡主落空无果，努力易付之东流。得此课者防受骗破失，不宜启动大事，宜止损观望。',
    items:[
      ['求事','落空，宜改期或换路径。'],
      ['财运','防骗防破，不借钱、不担保、不重仓。'],
      ['婚姻感情','缘薄莫强求，强求多伤。'],
      ['疾病','病情易隐匿，早查早治。'],
      ['出行外出','不宜远行，易空跑。'],
      ['失物','难寻，放下止损。']
    ],
    advice:'空亡之时，止损为盈：不新增承诺、不追加投入，等时运转再动。' }
];

const HOUR_NAMES = {1:'子',2:'丑',3:'寅',4:'卯',5:'辰',6:'巳',7:'午',8:'未',9:'申',10:'酉',11:'戌',12:'亥'};
const MONTH_NAMES = ['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','冬月','腊月'];
const CN_NUM = {'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
const MONTH_CN = {'正':1,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'冬':11,'十一':11,'腊':12,'十二':12};
const WEEK = ['日','一','二','三','四','五','六'];
const ZODIAC = ['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
const DIGIT_CN = ['〇','一','二','三','四','五','六','七','八','九'];

function dayName(n){
  const u = ['一','二','三','四','五','六','七','八','九','十'];
  if (n <= 10) return '初' + u[n-1];
  if (n < 20) return '十' + (n === 10 ? '' : u[n-11]);
  if (n === 20) return '二十';
  if (n < 30) return '廿' + u[n-21];
  return '三十';
}
function yearCN(y){
  return String(y).split('').map(ch => DIGIT_CN[+ch] || ch).join('');
}
function parseLunarMD(str){
  const m = String(str || '').match(/年(闰)?(.+)月(.+)$/);
  if (!m) return null;
  const month = MONTH_CN[m[2]] || 0;
  const d = m[3];
  let day = 0;
  if (d === '三十') day = 30;
  else if (d === '二十') day = 20;
  else if (d.startsWith('初')) day = CN_NUM[d[1]] || 0;
  else if (d.startsWith('十')) day = 10 + (CN_NUM[d[1]] || 0);
  else if (d.startsWith('廿')) day = 20 + (CN_NUM[d[1]] || 0);
  return (month && day) ? { month, day, isLeap: !!m[1] } : null;
}
function parseIntlMonth(raw){
  const s = String(raw || '').replace(/月$/g, '').trim();
  const isLeap = s.startsWith('闰') || /bis$/i.test(s);
  const clean = s.replace(/^闰/, '').replace(/bis$/i, '');
  if (/^\d+$/.test(clean)) return { month: parseInt(clean, 10), isLeap };
  return { month: MONTH_CN[clean] || 0, isLeap };
}
// 小六壬时辰序号（子=1…亥=12），晚子时归子
function hourNumOf(h){ return Math.floor(((h + 1) % 24) / 2) + 1; }
// iztro 时辰索引：早子=0…亥=11，晚子(23点)=12（会换日到次日）
function iztroIndex(h){ return h === 23 ? 12 : Math.floor((h + 1) / 2); }

function formatSolar(now){
  return now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 星期' + WEEK[now.getDay()]
    + ' ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
}

/**
 * 使用浏览器原生 Intl 中国农历（零依赖，替代 482KB iztro）。
 * 晚子时（23:00–23:59）按传统口径换日到次日。
 * 若运行环境不支持 u-ca-chinese，返回 null 以便上层兜底。
 */
function lunarFromIntl(now){
  if (typeof Intl === 'undefined' || !Intl.DateTimeFormat) return null;
  try {
    const h = now.getHours();
    const hourNum = hourNumOf(h);
    const target = new Date(now.getTime());
    if (h === 23) target.setDate(target.getDate() + 1);
    const fmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { year:'numeric', month:'long', day:'numeric' });
    const opts = fmt.resolvedOptions();
    if (!opts || opts.calendar !== 'chinese') return null;
    const parts = fmt.formatToParts(target);
    const map = {};
    parts.forEach(p => { map[p.type] = p.value; });
    const relYear = parseInt(map.relatedYear, 10);
    const pm = parseIntlMonth(map.month);
    const day = parseInt(map.day, 10);
    if (!pm.month || !(day >= 1 && day <= 30)) return null;
    const leapTxt = pm.isLeap ? '闰' : '';
    const lunarDate = (isNaN(relYear) ? '' : yearCN(relYear) + '年') + leapTxt + MONTH_NAMES[pm.month - 1] + dayName(day);
    const zodiac = isNaN(relYear) ? '' : ZODIAC[((relYear - 4) % 12 + 12) % 12];
    return {
      now, hourNum,
      month: pm.month, day, isLeap: pm.isLeap,
      lunarDate,
      solarText: formatSolar(now),
      lunarText: '农历' + lunarDate + ' · ' + HOUR_NAMES[hourNum] + '时',
      zodiac
    };
  } catch (e) {
    return null;
  }
}

/** 计算三传落宫 */
function cast(month, day, hourNum, lunarPrefix){
  const i1 = (month - 1) % 6;
  const i2 = (i1 + day - 1) % 6;
  const i3 = (i2 + hourNum - 1) % 6;
  const g = SIX[i3];
  const prefix = lunarPrefix || ('农历' + MONTH_NAMES[month - 1] + dayName(day));
  const process = prefix + '　' + HOUR_NAMES[hourNum] + '时：'
    + MONTH_NAMES[month - 1] + '从大安起数至「' + SIX[i1].name + '」；'
    + dayName(day) + '从' + SIX[i1].name + '起数至「' + SIX[i2].name + '」；'
    + HOUR_NAMES[hourNum] + '时从' + SIX[i2].name + '起数至「' + SIX[i3].name + '」。末传落宫：' + g.name + '。';
  return { i1, i2, i3, god: g, process };
}

const api = {
  SIX, HOUR_NAMES, MONTH_NAMES, WEEK,
  dayName, parseLunarMD, hourNumOf, iztroIndex, formatSolar, lunarFromIntl, cast
};

return api;
});
