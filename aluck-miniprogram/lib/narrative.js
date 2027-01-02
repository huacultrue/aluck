// ⚠️ 本文件由 scripts/build.js 从 shared/ 自动生成，请勿直接编辑
/**
 * 幸运A · 口语化叙述层（单一数据源）
 *
 * 目标：把报告文案从「标签：词条」的机械拼接，改成像朋友聊天一样的大白话。
 * 这里只产出「文本内容」，不碰 HTML；两端各自把文本套进自己的外壳。
 * 由 scripts/build.js 分发到 aluck/narrative.js（window.ALuckNarrative）
 * 与 aluck-miniprogram/lib/narrative.js（CommonJS）。
 *
 * 用法：Narrative.tell(chart, birthYear, T, L) -> { sections, summary, ... }
 *   T = knowledge（断语素材），L = logic（常量与纯逻辑）
 */
(function(root, factory){
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.ALuckNarrative = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function(){

// ============ 通用小工具 ============
const pick = (arr, seed) => arr[((seed % arr.length) + arr.length) % arr.length];
function hash(str){ let h = 0; for (const c of String(str || '')) h = (h * 31 + c.codePointAt(0)) | 0; return Math.abs(h); }
function brightLabel(b){ return ({'庙':'庙','旺':'旺','得':'利','利':'利','平':'平','不':'陷','陷':'陷'})[b] || '平'; }
function isBright(b){ return ['庙','旺','庙旺'].includes(b) || ['庙','旺'].includes(brightLabel(b)); }
function isDim(b){ return ['不','陷'].includes(brightLabel(b)); }
function palaceName(n){ return n === '命宫' ? '命宫' : n + '宫'; }
function mutStarsOf(p, L){
  if (L && typeof L.starsWithMutagen === 'function') return L.starsWithMutagen(p);
  return (p.majorStars || []).concat(p.minorStars || []).filter(x => x && x.mutagen);
}

// ============ 星曜「像人话」的表达 ============
// 每颗主星给三种说法：柔（庙旺）、中（平势）、提醒（落陷）。避免同一句式机械重复。
const STAR_VOICE = {
  '紫微': { soft:'骨子里有股想当主心骨的气质，遇事自然想自己拍板，被信任时反而更稳', mid:'有领导欲，也扛得住事，就是偶尔爱面子、希望被认可', warn:'掌控欲偏强又容易爱面子，放低一点姿态，路反而更宽' },
  '天机': { soft:'脑子转得快，点子多，最擅长把一团乱麻理清楚', mid:'聪明、爱琢磨，想法来得快，但容易想太多', warn:'想得太多反而内耗、变卦快，给自己设个"想完就做"的截止线' },
  '太阳': { soft:'像个小太阳，热情、坦荡、愿意付出，走到哪儿都能照亮一片', mid:'热心、要面子、乐意扛事，付出时记得也要照顾自己', warn:'付出太多容易耗自己，名声和面子别看得太重' },
  '武曲': { soft:'务实、果断、执行力强，对钱和资源天生敏感，是能扛事的实干派', mid:'说一不二、重结果，账算得清，就是说话偏直', warn:'太认死理容易把关系弄僵，柔一点不是输' },
  '天同': { soft:'随和、知足、心软，天生会把日子过得舒服，人缘也好', mid:'温和、不爱争，福气是有的，就怕少了股冲劲', warn:'太安逸容易错过机会，该争取时别一味退让' },
  '廉贞': { soft:'有原则也有审美，外圆内方，认真起来很靠谱', mid:'要强、较真，感情和做事都爱恨分明', warn:'容易在感情和情绪里较劲，放过别人也是放过自己' },
  '天府': { soft:'稳重大气，会存钱会管家，天生让人放心，是把局面守得住的人', mid:'稳、能包容、会累积，就是求稳时容易错过风口', warn:'守成没问题，但别把"稳"变成不敢动' },
  '太阴': { soft:'温柔细腻、共情力强，内心世界很丰富，安静但很有力量', mid:'感性、顾家、会储蓄，心思细就容易多想', warn:'夜里别想太多，情绪和睡眠要一起照顾' },
  '贪狼': { soft:'多才多艺、好奇心旺，人生像开了好几个副本，越探索越有料', mid:'人缘好、会来事、欲望也强，好处坏处都在"想要"两个字', warn:'兴趣太广容易分心，欲望太满容易不满足，学会取舍' },
  '巨门': { soft:'口才好、爱钻研，凡事要问个明白，靠嘴和专业吃饭很合适', mid:'能言善辩、疑心也重，话说得漂亮也容易得罪人', warn:'管住嘴是功课，少争辩、少猜疑，日子顺很多' },
  '天相': { soft:'稳重可靠、天生会协调，把事交给你基本不会出错', mid:'厚道、讲规矩、重承诺，是团队里让人安心的那个', warn:'太顾别人容易委屈自己，该表态时要表态' },
  '天梁': { soft:'老成持重、爱照顾人，自带长辈缘，遇到事常有惊无险', mid:'成熟、理性、操心命，别人有事第一反应找你', warn:'操心太多会累着自己，慈悲也要留一分给自己' },
  '七杀': { soft:'敢闯敢拼、冲劲十足，专挑硬仗打，越是有难度越来劲', mid:'果断、独立、性子急，独立得早也走得快', warn:'性子太急容易孤军奋战，学会借力会省力很多' },
  '破军': { soft:'不走寻常路、敢破敢立，人生变动多，但变动里往往藏着新机会', mid:'爱折腾、不喜欢守成，旧的不去新的不来', warn:'变化太频繁容易大起大落，动之前先留好退路' }
};

// 关键词（修正原来用 starNature 字符串切割出「主执行」这类怪词）
const STAR_KEYWORD = {
  '紫微':'主事、气场','天机':'机变、谋划','太阳':'热情、付出','武曲':'务实、执行',
  '天同':'随和、福气','廉贞':'原则、较真','天府':'稳重、积累','太阴':'细腻、积累',
  '贪狼':'多才、探索','巨门':'口才、钻研','天相':'协调、可靠','天梁':'稳当、荫庇',
  '七杀':'冲劲、开创','破军':'变革、破立'
};


// 每颗主星：优势在什么场景发挥、容易卡在哪、一条能上手的小建议。
// 总览和总结都从这里取话，避免到处重复同一句性格描述。
const STAR_SCENE = {
  '紫微': { shine:'需要有人拿主意、扛责任的场合，你站出来，局面就稳了一半', stuck:'太在意面子和认可时，容易把简单事想复杂', tip:'重要决定先听完别人的意见再拍板，你的权威感反而更足', where:'需要拍板和扛责任的场合' },
  '天机': { shine:'局面越乱，你越能理出头绪，策划、分析、救火这类活很适合你', stuck:'想得太多、迟迟不动手，是你最常见的内耗', tip:'给每个想法设个截止时间，想完就先做一小步', where:'局面混乱、需要理清头绪的时候' },
  '太阳': { shine:'需要露脸、带动气氛、替大家出头的场合，你的光藏不住', stuck:'总想着照顾所有人，最后累的是自己', tip:'付出之前先问一句"我还剩多少电"，留一分给自己', where:'需要露脸带动气氛的场合' },
  '武曲': { shine:'目标明确、要拿结果的时候，你的执行力很少让人失望', stuck:'说话太直、认死理，容易把关系弄僵', tip:'提意见前先肯定对方一句，硬话软说，效果翻倍', where:'目标明确、要拿结果的时候' },
  '天同': { shine:'需要耐心和好人缘的事，你做起来不费劲，别人也乐意配合', stuck:'太随和了，该争的时候容易往后退', tip:'把"我想要什么"提前写下来，关键时刻照着说出口', where:'需要耐心和好人缘的事上' },
  '廉贞': { shine:'讲原则、拼专业、拼审美的地方，你认真起来很能打', stuck:'在感情和情绪里较劲，是你最耗自己的地方', tip:'情绪上头时先离开现场十分钟，回来再谈', where:'讲原则、拼专业的领域里' },
  '天府': { shine:'管钱、管家、管团队这类要稳的活，交给你大家都放心', stuck:'求稳过头，容易眼看着机会从手边溜走', tip:'给自己留一小笔"试错预算"，小步试，不伤筋骨', where:'管钱管家管团队这类要稳的活上' },
  '太阴': { shine:'需要细心、共情和长期积累的事，你做得比大多数人好', stuck:'心思太细，夜里容易反复琢磨白天的事', tip:'睡前把烦心事写在纸上，写完就关灯，别在脑子里开会', where:'需要细心和长期积累的事上' },
  '贪狼': { shine:'新鲜事、新圈子、新玩法，你上手快，人缘也跟着来', stuck:'兴趣太广、什么都想要，精力容易被摊薄', tip:'同一时间只主攻一件事，其余的先记在清单里排队', where:'新鲜事和新圈子里' },
  '巨门': { shine:'靠嘴和专业吃饭的场合——谈判、教学、写作、咨询，你都有优势', stuck:'疑心重、爱争辩，容易在嘴上吃亏', tip:'话到嘴边先停三秒，能用提问代替反驳就用提问', where:'靠嘴和专业吃饭的场合' },
  '天相': { shine:'需要协调、把关、兜底的位置，你是团队里最让人安心的那个', stuck:'太顾及别人，自己的需求总排在最后', tip:'每周给自己留半天不被打扰的时间，天塌不下来', where:'需要协调把关的位置上' },
  '天梁': { shine:'别人慌的时候你最稳，适合做顾问、做后盾、做那个说公道话的人', stuck:'操心命，什么事都想管，最后累垮自己', tip:'分清"我的事"和"别人的事"，后者点到为止就好', where:'别人慌乱、需要主心骨的时候' },
  '七杀': { shine:'硬仗、开局、从零到一的事，你越有难度越来劲', stuck:'性子急、爱单干，容易把自己逼到孤军奋战', tip:'冲之前先找一个能商量的人，借力不丢人', where:'硬仗和从零开局的事上' },
  '破军': { shine:'旧局面打不开的时候，你敢掀桌子重来，这份魄力很少见', stuck:'变化太频繁，刚稳住又想折腾，容易大起大落', tip:'每次大变动前先留好退路——存款或备选方案，至少留一样', where:'旧局面打不开、需要破局的时候' }
};

// 事业 / 赚钱 / 感情的人话版（替代标签式短语，同一颗星在不同章节说法也不重样）
const CAREER_VOICE = {
  '紫微':'你适合站在能拍板的位置上，管理、带团队、做决策这类活，越往上走越顺手',
  '天机':'靠脑子吃饭是你的路子，策划、分析、咨询、技术这类越动脑越值钱的活适合你',
  '太阳':'你适合站在台前，公众事务、传播、管理这类需要露脸和号召力的方向跟你合拍',
  '武曲':'金融、技术、实业这类讲结果、拼执行的行业，你进去能站得住',
  '天同':'氛围轻松、福利稳定的环境最养你，服务、文创、与人打交道的活做得开心也长久',
  '廉贞':'越专业越吃香，法务、设计、精细化运营这类讲原则和审美的领域适合深耕',
  '天府':'管理、行政、资源整合这类要稳、要会守的岗位，是你的主场',
  '太阴':'文教、艺术、幕后策应这类安静但重要的活，你做起来细水长流',
  '贪狼':'业务、市场、娱乐这类要开拓、要应酬的方向，你的能量才放得开',
  '巨门':'法律、教培、传播、销售表达，凡是靠嘴和专业深度的活都适合你',
  '天相':'辅佐、协调、把关这类位置你坐得稳，是领导最想留住的那种人',
  '天梁':'教育、医疗、监察、顾问这类带点"照顾人"属性的工作，跟你的气质很合',
  '七杀':'创业、销售、攻坚型岗位，越是没人敢接的硬仗，越能显出你',
  '破军':'开创、变革、新兴行业适合你，守成的位置反而会把你憋坏'
};
const WEALTH_VOICE = {
  '紫微':'你对大钱有感觉，小打小闹提不起劲，适合把格局做大、把账算长远',
  '天机':'你的钱多半靠脑子赚，策划、中介、智囊类的活计比体力活更来财',
  '太阳':'名声和人脉就是你的财路，越愿意亮相、越被看见，机会越往你这儿来',
  '武曲':'你是天生的理财派，手头很少空着，稳扎稳打就能把钱攒厚',
  '天同':'财运讲究一个顺，不贪快财反而稳，细水长流最适合你',
  '廉贞':'你赚的是干净精致的钱，靠专业和口碑生财，糊涂钱你也看不上',
  '天府':'你特别会存钱守财，财库稳当，年龄越大底子越厚',
  '太阴':'你的财是慢慢攒出来的，储蓄、置产这类长线操作跟你最合拍',
  '贪狼':'财路宽，应酬和人缘都能生财，但要防着赚得多、花得也快',
  '巨门':'靠口才和专业深度赚钱，你的嘴和脑子就是提款机',
  '天相':'财来得稳，你也不爱冒无谓的风险，守住就是赚到',
  '天梁':'钱来得不算快，但贵人带财的路子不少，稳当比速度重要',
  '七杀':'财在开拓里，越拼越有，但投机这条路对你来说风险偏高',
  '破军':'赚钱的路子起伏大，适合在变化里找机会，赌博式的押注要避开'
};
const LOVE_SELF = {
  '紫微':'在感情里你习惯当那个拿主意的人，被崇拜、被需要会让你很受用',
  '天机':'你谈感情很看重聊不聊得来，精神上同频比什么都重要',
  '太阳':'你爱得坦荡主动，愿意付出，也不藏着掖着',
  '武曲':'你不太会说情话，但行动上从不含糊，靠谱就是你的浪漫',
  '天同':'你喜欢温和甜蜜的相处，陪伴感对你来说比轰轰烈烈重要',
  '廉贞':'你对感情认真又挑剔，爱恨分明，眼里揉不下沙子',
  '天府':'你求稳，喜欢门当户对、细水长流的那种踏实感',
  '太阴':'你的感情藏得深，表面安静，心里其实很在意对方的感受',
  '贪狼':'你桃花缘不差，感情生活容易多姿多彩，关键是收得住心',
  '巨门':'你在感情里爱讲理，话说开了什么都好，憋着最伤感情',
  '天相':'你认真负责，答应的事就做到，是那种能过一辈子的人',
  '天梁':'你谈感情像个长辈，成熟稳重，习惯照顾对方',
  '七杀':'你的感情来得快也烈，喜欢就直说，就是脾气要收着点',
  '破军':'你的感情经历容易有起伏，但每次重新开始你都更清楚自己要什么'
};
const ATTRACT = {
  '紫微':'有气场、能主事的人','天机':'聪明、聊得来的人','太阳':'热情开朗、像小太阳一样的人',
  '武曲':'务实能干、说话算数的人','天同':'温和好相处、过日子有滋味的人','廉贞':'有原则、有审美的人',
  '天府':'稳重大气、会过日子的人','太阴':'温柔细腻、懂你情绪的人','贪狼':'多才多艺、生活有意思的人',
  '巨门':'能说会道、有自己想法的人','天相':'稳重可靠、讲规矩的人','天梁':'成熟安稳、能给你安全感的人',
  '七杀':'果断有冲劲、不拖泥带水的人','破军':'不走寻常路、敢折腾的人'
};

// 每宫一条能直接上手的小建议（解盘落到行动上，而不是只给结论）
const PALACE_TIP = {
  '命宫':'这段时间可以多留意：什么场合让你最有劲儿，就多往那种场合凑，顺着自己的底色走最省力。',
  '兄弟':'和同辈、合伙人之间，钱和人情最好提前说清、落到纸面，亲兄弟明算账，关系反而长久。',
  '夫妻':'感情里有话直说、别让对方猜，是你这盘最值得练的一件事。',
  '子女':'对晚辈少一点安排、多一点倾听，你会发现关系松快很多。',
  '财帛':'先把每月的固定支出和储蓄定下来，剩下的再谈机会，顺序别反。',
  '疾厄':'作息和情绪是你身体的晴雨表，累了就歇，别等身体替你喊停；不舒服及时就医，别自己猜。',
  '迁移':'换个环境、出去走走对你有好处，重要出行提前留好余地就行。',
  '仆役':'交朋友看长期行动不看一时热乎，合伙借贷的事多留个心眼。',
  '官禄':'把一件事做深、做出名声，比频繁换赛道更适合你这张盘。',
  '田宅':'家里的事商量着来，置产这类大决定多看多比、不冲动。',
  '福德':'给自己留一块不被打扰的时间——散步、听歌、发呆都行，心先安下来。',
  '父母':'跟长辈和上司沟通，多解释一句、少顶一句，很多别扭就散了。'
};

// 空宫 / 年份的口语短语
const PHRASE = {
  emptyOverall: ['这一年你手里没有主打星，节奏更受身边人和大环境影响，顺势借力会比硬来省心','流年落在空宫，主打一个"灵活"——别定死计划，跟着机会走反而顺'],
  emptyMoney: ['钱的事跟着环境走，守比攻稳妥','财运起伏看机会，稳住基本盘最重要'],
  emptyCaution: ['别一个人拍脑袋，多听听靠谱的人','空宫之年最忌自作主张，借别人的力更稳']
};

// ============ 宫位差异化话术库 ============
// 同一个结论（星亮/星弱/化禄…）落到不同宫，说法也不一样——
// 这样不会让人觉得「换了个宫名就把同一句话又念了一遍」。
// 辅星搅局/帮衬的多话术：同宫多颗辅星时不至于「X搅局，Y搅局」念同一句
const AUX_NEG_VOICE = [
  '{aux}在旁边添乱，这块容易有反复',
  '碰上{aux}，过程会多些波折，心里也容易累',
  '{aux}是个变量，来了就得多留一手',
  '有{aux}干扰，别把计划排得太满',
  '{aux}容易让你分心，稳住节奏就好'
];
const AUX_POS_VOICE = [
  '有{aux}帮着，关键时候不掉链子',
  '{aux}在旁边助力，做事顺手不少',
  '得{aux}照应，贵人缘是真的不错',
  '{aux}添了把火，这块推起来更省力'
];

const PALACE_FALLBACK = {
  '命宫':'落在命宫，等于给性格打了个底色，你待人接物多少都带着它的影子。',
  '兄弟':'落在兄弟宫，你和同辈、合伙人的相处方式，就带着它的味道。',
  '夫妻':'落在夫妻宫，这种特质会直接投射到择偶标准和相处模式上。',
  '子女':'落在子女宫，你跟孩子、晚辈的缘分，会被它染上一层颜色。',
  '财帛':'落在财帛宫，赚钱的路子和花钱的习惯，都受它影响。',
  '疾厄':'落在疾厄宫，身体容易在对应的地方给你发信号。',
  '迁移':'落在迁移宫，出门在外、换环境的时候，这种特质最容易被放大。',
  '仆役':'落在仆役宫，你交朋友、找搭档的眼光，被它悄悄左右。',
  '官禄':'落在官禄宫，工作风格和事业走向，都带着它的印记。',
  '田宅':'落在田宅宫，家和不动产这件事，会被它影响。',
  '福德':'落在福德宫，你内心的满足感和精神状态，跟它关系最大。',
  '父母':'落在父母宫，长辈缘、和上级的相处，都带着它的色彩。'
};

// 每宫的 pros/cons 用各自的领域词，不再全盘「这块能发挥出来」
const PALACE_ASPECT = {
  '命宫':  { good:'{star}状态好，性格里的长处很明显', weak:'{star}偏弱，性格上这块要多打磨', lu:'化禄让性格更松弛、自带福气', quan:'化权让你更有主见、能拍板', ke:'化科给你加分，气质里带点书卷气', ji:'化忌让你容易跟自己较劲', goodAux:'有{aux}帮衬，性格里多了分助力', badAux:'{aux}搅局，脾气里夹了点急' },
  '兄弟':  { good:'{star}状态好，跟同辈相处你占得住理', weak:'{star}偏弱，手足或合伙的事要多费心', lu:'化禄让同辈缘变顺，容易得到帮衬', quan:'化权让你在同辈里说了算', ke:'化科让同辈口碑不错，遇事有人挺你', ji:'化忌容易跟兄弟朋友心里有别扭', goodAux:'有{aux}帮衬，同辈里有人挺你', badAux:'{aux}搅局，合伙借钱要留个心眼' },
  '夫妻':  { good:'{star}状态好，感情里你是主动的那一方', weak:'{star}偏弱，感情上得多花心思经营', lu:'化禄让感情甜蜜、容易遇到对你好的', quan:'化权让你在关系里想拿主导，注意分寸', ke:'化科让伴侣体面、感情有口碑', ji:'化忌是感情里放不下的结，最怕冷战', goodAux:'有{aux}帮衬，感情里有人牵线', badAux:'{aux}搅局，亲密关系容易起摩擦' },
  '子女':  { good:'{star}状态好，跟晚辈相处有你的章法', weak:'{star}偏弱，子女缘要慢慢养', lu:'化禄让子女缘厚、晚辈带给你快乐', quan:'化权让你对孩子要求高、管得严', ke:'化科让子女争气、读书有出息', ji:'化忌容易为孩子操心、放不下', goodAux:'有{aux}帮衬，晚辈里有人贴心', badAux:'{aux}搅局，跟孩子容易有代沟' },
  '财帛':  { good:'{star}状态好，赚钱的路子走得通', weak:'{star}偏弱，钱要慢慢挣、别急', lu:'化禄让财路变宽、容易有甜头', quan:'化权让你能掌控钱、主导财务', ke:'化科让赚钱有口碑、靠专业生财', ji:'化忌容易为钱焦虑、踩坑', goodAux:'有{aux}帮衬，财运有人带', badAux:'{aux}搅局，财库要防漏' },
  '疾厄':  { good:'{star}状态好，体质底子不错', weak:'{star}偏弱，身体这块要多照顾', lu:'化禄让恢复力强、小毛病少', quan:'化权让你精力旺，也容易累过头', ke:'化科让身体底子稳、养生有效', ji:'化忌容易把情绪压在身体上，别硬扛', goodAux:'有{aux}帮衬，恢复能力不错', badAux:'{aux}搅局，注意作息和情绪' },
  '迁移':  { good:'{star}状态好，出门在外你的气场撑得住', weak:'{star}偏弱，换环境时要多适应一阵', lu:'化禄让出门有收获、外地有机会', quan:'化权让你在外能拿主意', ke:'化科让在外有好口碑、贵人相助', ji:'化忌出门容易不顺、别硬闯', goodAux:'有{aux}帮衬，外面有人拉你一把', badAux:'{aux}搅局，出行留神、防意外' },
  '仆役':  { good:'{star}状态好，朋友里你是靠谱的那个', weak:'{star}偏弱，交友要擦亮眼', lu:'化禄让你朋友多、人脉带来机会', quan:'化权让你在圈子里有话语权', ke:'化科让圈子体面、朋友口碑好', ji:'化忌容易在朋友上吃亏、别轻易担保', goodAux:'有{aux}帮衬，圈子里有贵人', badAux:'{aux}搅局，交友要防小人' },
  '官禄':  { good:'{star}状态好，事业上撑得住场面', weak:'{star}偏弱，事业上要多积累几年', lu:'化禄让事业顺、机会主动找你', quan:'化权让你在职场能拍板、有主导权', ke:'化科让事业有口碑、靠专业立身', ji:'化忌是事业上的执念，别钻牛角尖', goodAux:'有{aux}帮衬，职场有人提携', badAux:'{aux}搅局，工作上有波折' },
  '田宅':  { good:'{star}状态好，家里你镇得住', weak:'{star}偏弱，家宅置产要慢慢来', lu:'化禄让家运旺、容易置产', quan:'化权让你在家里说了算', ke:'化科让家名声好、邻里和睦', ji:'化忌容易为家事操心、房子事多斟酌', goodAux:'有{aux}帮衬，家宅有依托', badAux:'{aux}搅局，家里容易有摩擦' },
  '福德':  { good:'{star}状态好，精神状态很稳', weak:'{star}偏弱，心里容易累、要学会放松', lu:'化禄让心态松弛、幸福感强', quan:'化权让你精神上有主见、不随波逐流', ke:'化科让心境清明、爱琢磨', ji:'化忌容易精神内耗、想太多', goodAux:'有{aux}帮衬，心里有支撑', badAux:'{aux}搅局，情绪容易被打扰' },
  '父母':  { good:'{star}状态好，长辈缘不错、有人罩', weak:'{star}偏弱，跟长辈沟通要多花心思', lu:'化禄让长辈缘厚、容易得到提点', quan:'化权让长辈对你要求高、管得严', ke:'化科让家教不错、长辈口碑好', ji:'化忌容易跟长辈有隔阂、别较劲', goodAux:'有{aux}帮衬，长辈里有人疼你', badAux:'{aux}搅局，跟上司要留心' }
};

// 每宫的收尾句：同一种状态，换个宫就换种说法（12 宫 × 6 种状态）
const PALACE_CLOSING = {
  '命宫': {
    empty:'命宫没坐主星，你的性格像块海绵，周围什么人就染什么色——选对圈子特别重要。',
    ji:'命宫带化忌，性格里有个绕不开的结；越想拧过来越费劲，想通那天人也跟着松了。',
    dim:'命宫主星偏弱，开局底气不太足，好在后天能养——多读书多历练，性子会越来越稳。',
    bright:'命宫主星明亮，性格里的长处藏不住，别人一眼就能看到你的光，顺着这劲儿走很吃香。',
    brightSha:'命宫底子好，旁边却有个煞星拉扯，等于好性格里夹了点急脾气——收着点反而更服人。',
    mid:'命宫星曜中等，性格不极端、可塑性很强；你走什么路，慢慢就长成什么样的人。'
  },
  '兄弟': {
    empty:'兄弟宫空着，同辈缘靠后天经营，真诚比算计管用，别把合伙当感情。',
    ji:'兄弟宫带化忌，同辈或合伙里有个让你放不下的人，钱和人情最好分开算。',
    dim:'兄弟宫主星偏弱，手足或伙伴帮不上太多忙，靠自己反而清爽。',
    bright:'兄弟宫主星明亮，同辈里你说话有人听，遇到事有人搭把手。',
    brightSha:'兄弟宫底子好，但旁边有煞星，朋友靠得住也偶尔掉链子，借钱担保要多想一步。',
    mid:'兄弟宫星曜中等，同辈缘平平淡淡，处得来就处，不必强求。'
  },
  '夫妻': {
    empty:'夫妻宫空着，感情模式很有弹性，遇到什么样的人就容易变成什么样——选人比改造人重要。',
    ji:'夫妻宫带化忌，感情里最怕冷战和憋着不说；有话说开，比猜来猜去强。',
    dim:'夫妻宫主星偏弱，感情起步慢一点没关系，慢慢挑、认真处比赶进度强。',
    bright:'夫妻宫主星明亮，感情里你吸引力和主动性都够，遇到对的人要珍惜。',
    brightSha:'夫妻宫底子好但带煞，亲密关系容易有点急脾气，给彼此留点缓冲反而长久。',
    mid:'夫妻宫星曜中等，感情不轰轰烈烈也不冷淡，用心经营就能细水长流。'
  },
  '子女': {
    empty:'子女宫空着，和晚辈的缘分比较随缘，顺其自然反而相处得轻松。',
    ji:'子女宫带化忌，容易为孩子的事操心，学会放手一点，彼此都自在。',
    dim:'子女宫主星偏弱，子女缘要慢慢养，别把期待压成孩子的负担。',
    bright:'子女宫主星明亮，跟晚辈相处有你的章法，也容易得到他们的反馈和成就感。',
    brightSha:'子女宫底子好但带煞，跟孩子容易有代沟，多听少说比讲道理管用。',
    mid:'子女宫星曜中等，亲子关系不紧不松，保持尊重比每天管着更好。'
  },
  '财帛': {
    empty:'财帛宫空着，钱的事跟着环境走，别定死一套赚法，顺势调整最实在。',
    ji:'财帛宫带化忌，钱上容易有个反复踩的坑，先把消费和借贷管住再谈赚。',
    dim:'财帛宫主星偏弱，财路不算宽，稳扎稳打慢慢积累比追风口安全。',
    bright:'财帛宫主星明亮，赚钱的路子走得通，敢下手也要会落袋为安。',
    brightSha:'财帛宫底子好但带煞，赚得到也容易漏，先堵漏再谈赚，别贪快。',
    mid:'财帛宫星曜中等，钱不算大起大落，把收支理清楚比什么都强。'
  },
  '疾厄': {
    empty:'疾厄宫空着，体质底子不算差，但别仗着年轻透支，作息是长期账。',
    ji:'疾厄宫带化忌，身体最记情绪的账，累了就歇，别硬扛。',
    dim:'疾厄宫主星偏弱，先天底子一般，正好提醒你早点养成好习惯。',
    bright:'疾厄宫主星明亮，体质底子不错，保持住作息就能一直稳。',
    brightSha:'疾厄宫底子好但带煞，小毛病容易反复，定期体检比自己瞎猜强。',
    mid:'疾厄宫星曜中等，身体没大毛病，注意劳逸结合就够。'
  },
  '迁移': {
    empty:'迁移宫空着，出门在外的运势看机会也看人，换个环境反而容易打开局面。',
    ji:'迁移宫带化忌，出门容易遇到不顺，行程多留余地，别硬闯。',
    dim:'迁移宫主星偏弱，换环境要多适应一阵，别急着一步到位。',
    bright:'迁移宫主星明亮，走到哪儿气场都撑得住，外出和异地发展对你友好。',
    brightSha:'迁移宫底子好但带煞，外面机会多也有小波折，出行留神就好。',
    mid:'迁移宫星曜中等，本地外地都能待，哪里有机会就往哪里走。'
  },
  '仆役': {
    empty:'仆役宫空着，朋友圈比较随缘，质量比数量重要，几个真朋友胜过一堆点赞。',
    ji:'仆役宫带化忌，交友容易看走眼，合伙和借贷要格外慎重。',
    dim:'仆役宫主星偏弱，别指望靠人脉成事，先把自己的本事练硬。',
    bright:'仆役宫主星明亮，圈子里你说话有分量，朋友也愿意帮你。',
    brightSha:'仆役宫底子好但带煞，朋友圈里有能人也有是非，离利益远一点更稳。',
    mid:'仆役宫星曜中等，朋友不算多也不少，处得舒服的就够了。'
  },
  '官禄': {
    empty:'官禄宫空着，事业方向不用定死，多试几种找到顺手的路更实在。',
    ji:'官禄宫带化忌，事业上有个执念绕不开，别在死胡同里较劲，换条路反而是出路。',
    dim:'官禄宫主星偏弱，事业起步慢一点，靠年资和专业慢慢熬出来。',
    bright:'官禄宫主星明亮，事业上撑得住场面，适合往管理和专业两头走。',
    brightSha:'官禄宫底子好但带煞，能成事也多波折，把关键节点盯紧就行。',
    mid:'官禄宫星曜中等，工作稳定推进，走专业路线比追热门靠谱。'
  },
  '田宅': {
    empty:'田宅宫空着，家和不动产这事不用急，攒够底气再谈置产最稳。',
    ji:'田宅宫带化忌，为家事操心多，房子和家人的事多斟酌、别冲动决定。',
    dim:'田宅宫主星偏弱，置产要慢慢来，先把居住安稳放在第一位。',
    bright:'田宅宫主星明亮，家里你镇得住，家底和置产运都不差。',
    brightSha:'田宅宫底子好但带煞，家里容易有摩擦，多沟通比硬碰硬有用。',
    mid:'田宅宫星曜中等，家运平稳，把日子过踏实就是福气。'
  },
  '福德': {
    empty:'福德宫空着，精神世界比较随缘，找到让自己安静下来的方式最重要。',
    ji:'福德宫带化忌，心里容易累，学着放下想不开的事，养心比养身更要紧。',
    dim:'福德宫主星偏弱，幸福感要自己找，别把快乐全押在别人身上。',
    bright:'福德宫主星明亮，精神状态很稳，心里始终留着一块自留地。',
    brightSha:'福德宫底子好但带煞，情绪容易被打扰，给自己留点独处时间。',
    mid:'福德宫星曜中等，心态平和，日子过得下去就是福。'
  },
  '父母': {
    empty:'父母宫空着，长辈缘比较淡也比较自由，保持距离反而相处得舒服。',
    ji:'父母宫带化忌，跟长辈容易有隔阂，别较劲，把关心和管束分开看。',
    dim:'父母宫主星偏弱，长辈帮不上太多，反而逼你早点独立。',
    bright:'父母宫主星明亮，长辈缘不错、有人罩，遇到事有人替你说话。',
    brightSha:'父母宫底子好但带煞，长辈关心你但方式可能急，多解释少顶嘴。',
    mid:'父母宫星曜中等，长辈缘平平，逢年过节问候到位就够了。'
  }
};

// ============ 古籍术语白话注解 ============
// 传统说法里常出现「遇火铃反凶」这类行话，直接甩给读者看不懂。
// 这里在术语后就近补一句解释；长短术语按长度优先，一次扫描避免嵌套。
const TERM_GLOSS = {
  '遇火铃反凶':'火铃是火星、铃星两颗煞星；意思是福气碰上它们容易打折、转成麻烦',
  '逢火铃偏财暴发':'火铃指火星、铃星；偏财是意外之财，意思是这类组合容易有来得快的外快',
  '陷地遇火羊破局，则下贱孤寡夭折':'陷地指星曜亮度弱的位置，火羊是火星、擎羊两颗煞星，破局是格局被冲坏；古籍话说得很重，现在当提醒看就好，别往心里去',
  '要入庙方富贵':'入庙指星曜处在亮度足的位置，意思是状态够好才显出好处',
  '要有左辅右弼来会才成君王之相':'左辅、右弼是两颗贵人星，君王之相指能挑大梁、当领导的格局',
  '七杀朝斗格则武职大贵':'朝斗格是七杀落在特定宫位的说法，传统认为适合军警、纪律类工作',
  '陷地加煞主弃祖离宗':'陷地是亮度弱、加煞是又碰上煞星；弃祖离宗指离开家乡往外发展',
  '逢禄存武曲聚财大':'禄存、武曲都是财星，凑在一起传统认为特别能聚财',
  '单独一颗不论解厄':'解厄是化解麻烦的意思，这句是说单颗星撑不起这个作用',
  '带次桃花也带武官气':'次桃花指感情上的吸引力，武官气指行动力和执行力',
  '倪师称文官带、走正财':'倪师指倪海厦，文官带是走文职、靠专业的路线',
  '倪师说「太阳星是武官，武官带」':'倪师指倪海厦，武官带是走军警、纪律或需要魄力的路线',
  '男作父星、女为夫主':'传统把太阳对应男性长辈、丈夫，是取象说法，看盘时参考就好',
  '惟会火铃能富贵':'火铃是火星、铃星，传统认为贪狼遇上这两颗反而能成事，和一般见煞就怕不同',
  '《全书》说':'《全书》指《紫微斗数全书》，是传统命理古籍',
  '入庙富贵':'入庙是星曜亮度足的位置，传统认为这时福气才显出来',
  '七杀朝斗格':'朝斗格是七杀的特殊位置组合，传统认为适合武职、军警',
  '次桃花':'次桃花就是感情上的吸引力，比正桃花弱一档',
  '文官带':'文官带指适合走文职、靠专业的路线',
  '武官带':'武官带指适合走军警、纪律或需要魄力的路线',
  '横财':'横财指意外之财、非固定收入',
  '偏财':'偏财指正财之外的机会财、外快',
  '火铃':'火星、铃星两颗煞星',
  '火羊':'火星、擎羊两颗煞星',
  '陷地':'星曜亮度弱的位置',
  '入庙':'星曜亮度足的位置',
  '解厄':'化解麻烦、挡灾的意思',
  '弃祖离宗':'离开家乡到外地发展',
  '印星':'掌印的副手，位子高但实权有限',
  '荫星寿星':'主庇护、长辈缘和长寿的星',
  '耗星':'主破耗、先破后立的星',
  '将星':'带兵打仗的星，主权威和冲劲',
  '帝星':'帝王之星，主领导气场',
  '财库星':'主存钱、置产的星',
  '禄存':'财星，主稳定收入和积蓄'
};
const GLOSS_RE = new RegExp(Object.keys(TERM_GLOSS).sort((a,b)=>b.length-a.length)
  .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
function glossTerms(text){
  return String(text || '').replace(GLOSS_RE, m => m + '（' + TERM_GLOSS[m] + '）');
}

// 星曜开场句式池：同宫多颗星、同星落不同宫，开头都换个说法
const STAR_OPEN = [
  (s, p) => '说到' + s + '在' + p + '：',
  (s, p) => s + '落在' + p + '，',
  (s, p) => p + '见' + s + '，',
  (s, p) => '把' + s + '放进' + p + '，',
  (s, p) => s + '进到' + p + '，'
];
const STATE_WORD = {
  bright: [
    '这颗星在你盘里状态很好，优点能放开手脚发挥',
    '它亮度足，力量使得出来',
    '这颗星正处在有劲儿的状态，长处容易被看见'
  ],
  mid: [
    '这颗星状态中等，好坏很看旁边的搭配和你怎么用',
    '它力量不算强也不算弱，走什么路看你后天的选择',
    '亮度平平，得靠搭配和经营才出彩'
  ],
  dim: [
    '这颗星在你盘里有点"水土不服"，容易把短板放大',
    '它亮度偏弱，力量使不太出来',
    '这颗星状态不太理想，得靠后天多补一把'
  ]
};

// ============ 文案生成：十二宫详批 ============
function voiceOf(s){
  const v = STAR_VOICE[s.name] || {};
  return isBright(s.brightness) ? (v.soft || s.name + '的长处') : isDim(s.brightness) ? (v.warn || s.name + '要留意的地方') : (v.mid || s.name + '的特质');
}

function tellStar(s, p, T, L, borrowedFrom, idx, seen){
  idx = idx || 0;
  const state = voiceOf(s);
  const key = s.name + '|' + p.name;
  const seed = hash(key);
  const tier = isBright(s.brightness) ? 'bright' : isDim(s.brightness) ? 'dim' : 'mid';
  const stateWord = pick(STATE_WORD[tier], seed);
  let opening;
  if (borrowedFrom){
    opening = idx === 0
      ? palaceName(p.name) + '本身没坐主星，借对宫（' + palaceName(borrowedFrom) + '）的' + s.name + '来看：'
      : '对宫的' + s.name + '也一起看：';
  } else {
    opening = pick(STAR_OPEN, seed + 1)(s.name, palaceName(p.name));
  }

  // 状态和性格合成一句说完，不再「它……。它……。」两句机器人腔
  let body = opening + stateWord + '——说人话就是，' + state + '。';

  // 落宫具体化：星×宫批注优先；兜底话术同宫只出现一次，第二颗星改说两星配合
  const note = T.starPalaceNote[key];
  if (note) body += note;
  else if (idx === 0) body += (PALACE_FALLBACK[p.name] || ('放在' + palaceName(p.name) + '，这份特质就作用在「' + governShort(p.name, T, L) + '」上。'));
  else body += pick([
    '两颗星凑在' + palaceName(p.name) + '，性格是混着来的，哪个更强看当时场景。',
    '它和同宫那颗星互相掺和，' + palaceName(p.name) + '这一块的味道就是这么调出来的。',
    '放在一起看，' + palaceName(p.name) + '这块是两种特质叠加，不用只盯着一颗。'
  ], seed);

  // 四化口语：按宫位换说法
  if (s.mutagen && !borrowedFrom){
    const asp = PALACE_ASPECT[p.name] || {};
    const local = asp[{ '禄':'lu', '权':'quan', '科':'ke', '忌':'ji' }[s.mutagen]];
    body += local ? local + '。' : (T.mutText[s.mutagen] || '').replace(/^再加/, '');
  }

  // 传统说法：开场轮换，术语就近补白话解释
  const mined = T.starBright && T.starBright[s.name];
  if (mined){
    const main = isDim(s.brightness)
      ? (mined['落陷'] || mined['庙旺'])
      : (mined['庙旺'] || mined['落陷']);
    if (main && !(seen && seen.has(s.name + '|' + main))){
      if (seen) seen.add(s.name + '|' + main);
      body += pick(['老话里有这么一句：','传统说法是这样讲的：','古人对这颗星的评价是：','顺带听一句老话：'], seed + 2) + glossTerms(main.replace(/。$/, '')) + '。';
    }
  }
  return body.replace(/。。/g, '。');
}

function governShort(n, T, L){
  return (L && L.PALACE_SHORT && L.PALACE_SHORT[n]) || (T.palaceGovern[n] || '').split('、')[0];
}

function fill(tpl, star, aux){
  return String(tpl || '').replace(/\{star\}/g, star || '').replace(/\{aux\}/g, aux || '');
}

function tellPalace(p, chart, T, L, seen){
  const g = governShort(p.name, T, L);
  const asp = PALACE_ASPECT[p.name] || {};
  const mutList = mutStarsOf(p, L);
  const hasJi = mutList.some(s => s.mutagen === '忌');
  const bright = p.majorStars.filter(s => isBright(s.brightness)).length;
  const allDim = p.majorStars.length && p.majorStars.every(s => isDim(s.brightness));
  const badAuxList = p.minorStars.concat(p.adjectiveStars).filter(s => (L.BAD_AUX || []).includes(s.name));
  const goodAuxList = p.minorStars.concat(p.adjectiveStars).filter(s => (L.GOOD_AUX || []).includes(s.name));

  const pros = [], cons = [];
  // 同宫多颗星状态相同只说一次，把星名并到一句里，避免「X状态好…Y状态好…」复读
  const brightNames = p.majorStars.filter(s => isBright(s.brightness)).map(s => s.name);
  const dimNames = p.majorStars.filter(s => isDim(s.brightness)).map(s => s.name);
  if (brightNames.length) pros.push(fill(asp.good || '{star}状态好', brightNames.join('、')));
  if (dimNames.length) cons.push(fill(asp.weak || '{star}偏弱', dimNames.join('、')));
  mutList.forEach(s => {
    if (s.mutagen === '禄') pros.push(fill(asp.lu || '{star}化禄，路子顺', s.name));
    if (s.mutagen === '权') pros.push(fill(asp.quan || '{star}化权，你能拿主导', s.name));
    if (s.mutagen === '科') pros.push(fill(asp.ke || '{star}化科，有口碑', s.name));
    if (s.mutagen === '忌') cons.push(fill(asp.ji || '{star}化忌，是心里的功课', s.name));
  });
  const auxBase = hash(p.name);
  goodAuxList.forEach((s, i) => pros.push(fill(pick(AUX_POS_VOICE, auxBase + i), '', s.name)));
  badAuxList.forEach((s, i) => cons.push(fill(pick(AUX_NEG_VOICE, auxBase + i), '', s.name)));

  const opp = p.majorStars.length ? null : L.findOpposite(chart, p);
  const starTexts = p.majorStars.length
    ? p.majorStars.map((s, i) => tellStar(s, p, T, L, null, i, seen))
    : ((opp && opp.majorStars) || []).map((s, i) => tellStar(s, p, T, L, opp.name, i, seen));

  // 收尾句：按「空宫 / 化忌 / 全弱 / 亮无煞 / 亮有煞 / 中等」取该宫专属话术
  const c = PALACE_CLOSING[p.name] || {};
  let closing;
  if (!p.majorStars.length) closing = c.empty || ('「' + g + '」这块可塑性很强，受环境和身边人影响大。');
  else if (hasJi) closing = c.ji || ('「' + g + '」是你这辈子放不下的功课，想通一次成长就快一截。');
  else if (allDim) closing = c.dim || ('「' + g + '」这块会有点费劲，别硬扛，慢慢来。');
  else if (bright && !badAuxList.length) closing = c.bright || ('「' + g + '」是你的加分项，顺着势头走容易出成果。');
  else if (bright && badAuxList.length) closing = c.brightSha || ('「' + g + '」底子不错但有点小干扰，多一分耐心就好。');
  else closing = c.mid || ('「' + g + '」属于中等配置，能走多远主要看后天怎么经营。');

  const aux = p.minorStars.concat(p.adjectiveStars).filter(s => (L.AUX_TAG || {})[s.name]);
  const auxText = aux.length
    ? '旁边还坐着' + aux.map(s => s.name + '（管' + L.AUX_TAG[s.name] + '）').join('、') + '，'
      + pick([
          '都是配角，但调味作用不小，这一块的味道会被它们带偏一点。',
          '平时不抢戏，关键时候会影响你做事的手感。',
          '主线还是主星说了算，它们负责添细节。'
        ], hash(p.name))
    : '';
  const organText = (p.name === '疾厄' && T.organByBranch[p.earthlyBranch])
    ? '顺带一提，按子午流注的说法，' + p.earthlyBranch + '宫对应「' + T.organByBranch[p.earthlyBranch] + '」，这块是你先天比较敏感的地方，平时多照顾着点。'
    : '';

  // 落到行动上的一句（追加字段，旧调用方不读也不受影响）
  const advice = PALACE_TIP[p.name] || '';
  return { hasMajor: !!p.majorStars.length, starTexts, pros, cons, closing, auxText, organText, advice };
}

// ============ 文案生成：格局（把古文翻成大白话） ============
const PATTERN_PLAIN = {
  'rijue':  '太阳和太阴一左一右夹着你的命宫，像有人替你把场子撑起来了。老话说财禄、祖业都不缺，翻成大白话就是：起点不差，后天赚钱的路子也宽。当然，好底子还得配上好时机才兑现。',
  'zifu':   '紫微和天府一边一个夹着命宫，是"管事"和"管家"两颗星来撑你。你天生适合带队伍、扛担子，别人也愿意把事交给你。',
  'kuiyue': '天魁、天钺这两颗贵人星夹着命宫，读书、考试、走正道这件事对你比较友好，关键节点上常有人拉你一把。',
  'juri':   '太阳和巨门同在命宫而且都很亮，靠嘴吃饭、靠专业立身是你的强项，做业务、老师、律师这类都合适。传统说得夸张（"富可敌国"），当个好兆头看就行，真本事还得自己攒。',
  'xiongsu':'廉贞守命在寅或申，是"又讲原则又能办事"的组合，适合在专业领域或管理岗出头。感情上容易起波澜，稳住情绪就稳住了运。',
  'yuelang':'太阴在亥宫守命，月亮正当空，最亮的时候。你气质清秀温和，审美和感受力都好，适合把感性和才华变成作品。',
  'rizhao': '太阳在卯宫守命，正是日出东方。你身上有股光明正大、往前冲的劲儿，事业像早晨的太阳，慢慢往上走。',
  'mingzhu':'命宫在未，太阳太阴同时照到，是格局里很漂亮的一种。你做事公道、有格局，适合做需要协调各方、扛大场面事。',
  'jiangxing':'武曲和破军一起来照命，一个管钱一个管闯，是能带兵打仗的组合。适合创业、攻坚、带项目，越是有硬仗越能显出你。',
  'luma':   '禄（财）和天马（走动）凑在一起，典型的"动中生财"。你钱多路子广，但多半是在奔波、跑动、换环境里赚到的，闲着反而没机会。',
  'jiyue':  '天机、太阴、天同、天梁四颗星会照，性子温和、做事稳妥，适合在稳定单位、学校、机构里长期深耕，靠专业和口碑吃饭，是"温驯但耐用"的命。',
  'yangtuo':'擎羊、陀罗夹着命宫，容易招小人、耳根子也软，被人一说就动摇。不过这格最怕"不知道"，真认清自己的短板、管住脾气，反而能化解大半。',
  'fanbei': '太阳或太阴落陷在命宫，传统叫"离祖"，意思是留在原地施展不开，换个环境、往外走反而顺。把变动看成机会，别恋战。',
  'bankong':'廉贞、贪狼落陷冲着命宫，传统提醒三十岁前后容易有大变化。听着吓人，其实是提醒你：那几年别赌、别冲动，稳着过就能绕开。',
  'tianluo':'命宫在辰或戌，传统叫"天罗地网"，一辈子容易有被捆住、施展不开的感觉。这类盘往往要靠走到对的运、或者主动跳出旧框子，才打得开局面。'
};

function tellPatterns(chart, T, L){
  const keys = L.detectPatterns(chart);
  if (!keys.length) return {
    intro: '你的盘没有凑成特别典型的格局。别失望——格局只是命里的"特殊加成"，不是唯一标准。真正决定日子好不好过的，还是十二宫的星曜搭配和四化走向，下面一条条跟你说。',
    items: []
  };
  return {
    intro: '先看你命里有没有"特殊加成"。格局说白了就是几种典型的星曜组合，吉的加分、凶的提醒，但都要运气配合才应验——所以下面这些，当参考别当判决书。',
    items: keys.map((k, i) => {
      const p = T.patterns[k] || {};
      const tip = (p.type === '凶')
        ? pick(['所以你可以这样：提前知道短板在哪，绕着走、补着走，就不算被它拿捏。','落到实处就是：这类提醒当天气预报看，带伞出门，雨就淋不着你。'], hash(k) + i)
        : pick(['所以你可以这样：底子是加分项，但要主动去用——机会来了别谦让过头。','落到实处就是：好牌在手，记得打出来，藏着不用等于没有。'], hash(k) + i);
      return { name:p.name || k, type:p.type || '吉', text: (PATTERN_PLAIN[k] || p.desc || '') + tip };
    })
  };
}

// ============ 文案生成：四化主线 ============
function tellSihua(chart, T, L){
  const intro = '生年四化是你整张盘的"主线剧情"，一共四条：化禄是顺遂、有甜头的地方，化权是你能拿主导的地方，化科是有名声、有贵人的地方，化忌是你最放不下、要慢慢修炼的功课。落到哪个宫，哪块就被"点了火"。';
  const lines = ['禄','权','科','忌'].map(k => {
    const spots = [];
    chart.palaces.forEach(p => mutStarsOf(p, L).forEach(x => { if (x.mutagen === k) spots.push({ star:x.name, pal:p.name }); }));
    let text;
    if (spots.length){
      text = spots.map(s => {
        const asp = PALACE_ASPECT[s.pal] || {};
        const local = asp[{ '禄':'lu', '权':'quan', '科':'ke', '忌':'ji' }[k]];
        return s.star + '在' + palaceName(s.pal) + '——' + (local || (T.mutText[k] || '').replace(/^再加/, ''));
      }).join('；');
    } else {
      text = '这一条在你盘上不突出，不用刻意找它，顺其自然就好。';
    }
    const tip = {
      '禄':'所以你可以多往这块投入时间，顺风的时候把根基扎深一点。',
      '权':'所以你可以主动争取话语权，但记得给别人留台阶，强势和体面能兼得。',
      '科':'所以你可以把专业和口碑当资产经营，关键时候它们比关系还管用。',
      '忌':'所以你可以把这块当长期功课：不较劲、不逃避，一点点松绑，成长往往就藏在这里。'
    }[k];
    return { key:k, title:'化' + k, text: text.replace(/。$/, '') + '。' + tip };
  });
  return { intro, lines };
}

// ============ 文案生成：十年大限 ============
function tellDecadal(chart, birthYear, T, L){
  const nowAge = new Date().getFullYear() - birthYear + 1;
  const list = chart.palaces.slice().sort((a,b) => a.decadal.range[0] - b.decadal.range[0]);
  const current = list.find(p => nowAge >= p.decadal.range[0] && nowAge <= p.decadal.range[1]);
  const items = list.map(p => ({
    range: p.decadal.range,
    palace: palaceName(p.name),
    theme: (L.DOMAIN_WORD || {})[(L.DOMAIN_OF || {})[p.name]] || '人生课题',
    stars: p.majorStars.map(s => s.name),
    isNow: current === p
  }));

  let currentDetail = null;
  if (current){
    const stars = current.majorStars.length ? current.majorStars : (L.findOpposite(chart, current) || { majorStars:[] }).majorStars;
    const pros = [], cons = [];
    const bn = current.majorStars.filter(x => isBright(x.brightness)).map(x => x.name);
    const dn = current.majorStars.filter(x => isDim(x.brightness)).map(x => x.name);
    if (bn.length) pros.push(bn.join('、') + '状态不错，这十年在「' + governShort(current.name, T, L) + '」上比较使得上劲');
    if (dn.length) cons.push(dn.join('、') + '偏弱，这块要多花点耐心，别跟自己较劲');
    mutStarsOf(current, L).forEach(x => {
      if (x.mutagen === '禄') pros.push(x.name + '化了禄，路相对好走，也容易有甜头');
      if (x.mutagen === '权') pros.push(x.name + '化了权，你有机会拿到主导权');
      if (x.mutagen === '科') pros.push(x.name + '化了科，名声和贵人缘是加分项');
      if (x.mutagen === '忌') cons.push(x.name + '化了忌，「' + governShort(current.name, T, L) + '」是这十年的功课，慢慢解');
    });
    const goodAux = current.minorStars.concat(current.adjectiveStars).filter(x => (L.GOOD_AUX || []).includes(x.name)).map(x => x.name);
    const badAux = current.minorStars.concat(current.adjectiveStars).filter(x => (L.BAD_AUX || []).includes(x.name)).map(x => x.name);
    if (goodAux.length) pros.push('有' + goodAux.join('、') + '照着，关键时候容易有人搭把手');
    if (badAux.length) cons.push(badAux.join('、') + '在旁边添变量，计划多留一点余地');
    const starLine = stars.length
      ? stars.map(x => (STAR_VOICE[x.name] || {}).mid || voiceOf(x)).join('；') + '。'
      : '这一限没坐主星，走势更受环境和身边人影响，顺势借力比硬扛省心。';
    currentDetail = {
      title: '你当下的大限 · ' + current.decadal.range[0] + '–' + current.decadal.range[1] + '岁 · ' + palaceName(current.name),
      text: '这十年，生活的重心会慢慢落到「' + governShort(current.name, T, L) + '」上。' + (current.majorStars.length ? '坐镇的是' + stars.map(x => x.name).join('、') + '：' : '') + starLine,
      pros, cons,
      advice: PALACE_TIP[current.name] || ''
    };
  }
  return { intro:'大限就是十年一换的"人生主题"。每十年走一个宫，主题变了，你该使劲的方向也跟着变。看看你现在正走哪一段：', items, currentDetail };
}

// ============ 文案生成：适合与避坑 ============
function tellAdvice(chart, T, L){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const guanlu = chart.palaces.find(p => p.name === '官禄');
  const caibo = chart.palaces.find(p => p.name === '财帛');
  const allStars = p => L.allStarNames(p);
  const SD = L.SD || {};
  const suit = [], avoid = [];
  ming.majorStars.concat(guanlu.majorStars).forEach(s => {
    const line = CAREER_VOICE[s.name];
    if (line && !suit.includes(line)) suit.push(line + '。');
  });
  if (caibo.majorStars.some(s => ['太阴','天府','武曲'].includes(s.name)) || allStars(caibo).includes('禄存'))
    suit.push('适合走长线积累的财路——储蓄、置产、稳健理财，让钱慢慢滚起来');
  if (!suit.length && ming.majorStars.some(s => ['天机','天梁','巨门'].includes(s.name)))
    suit.push('适合靠脑子和专业吃饭——研究、分析、有壁垒的技术活，越深耕越值钱。');

  if (caibo.majorStars.some(s => ['破军','七杀','贪狼'].includes(s.name)) || mutStarsOf(caibo, L).some(s => s.mutagen === '忌'))
    avoid.push('别碰短期投机、高杠杆和听消息重仓，你的财运最怕"快"字');
  if (allStars(caibo).some(n => ['地空','地劫'].includes(n)))
    avoid.push('财库有漏，先堵漏再谈赚——重资产押注和冲动消费都要收着点');
  const juJi = chart.palaces.find(p => p.majorStars.some(s => s.name === '巨门' && s.mutagen === '忌'));
  if (juJi) avoid.push('管住嘴，别和人争口舌——巨门化忌最怕祸从口出，有事好好说');
  const jiE = chart.palaces.find(p => p.name === '疾厄' && mutStarsOf(p, L).some(s => s.mutagen === '忌'));
  if (jiE) avoid.push('别熬夜、别生闷气，你的身体最记情绪的账，累了就歇');
  const puSha = chart.palaces.find(p => p.name === '仆役' && p.minorStars.concat(p.adjectiveStars).some(s => (L.BAD_AUX || []).includes(s.name)));
  if (puSha) avoid.push('朋友合伙、借贷担保要慎重——外人圈带煞，一牵扯利益容易翻脸');
  const mingJi = mutStarsOf(ming, L).some(s => s.mutagen === '忌');
  if (mingJi) avoid.push('别在执念里死磕——越想抓紧越容易漏，换个赛道反而是出路');
  if (!avoid.length) avoid.push('没有特别明显的大坑，但也别贪快、别赌，稳字当头最安全');
  if (!suit.length) suit.push('方向不必定死，你的路比较宽，多试几种找到顺手的就好');
  return { suit:suit.slice(0,4), avoid:avoid.slice(0,5) };
}

// ============ 文案生成：感情小结 ============
function tellLove(chart, T, L){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const fq = chart.palaces.find(p => p.name === '夫妻');
  const mStars = ming.majorStars;
  const borrowed = !fq.majorStars.length;
  const fStars = fq.majorStars.length ? fq.majorStars : (L.findOpposite(chart, fq) || { majorStars:[] }).majorStars;

  let text = '先说说你自己谈感情的样子。';
  text += mStars.length
    ? mStars.map(s => LOVE_SELF[s.name] || voiceOf(s)).join('；') + '。'
    : '你命宫没坐主星，感情模式比较有弹性，遇到什么样的人，就容易被带成什么节奏——所以选人对你格外重要。';
  if (fStars.length){
    text += '再看你容易被什么样的人吸引：' + fStars.map(s => ATTRACT[s.name] || (s.name + '气质的人')).join('，或者') + '，这类人往往一下子就能抓住你的注意力。';
    if (borrowed) text += '（夫妻宫是空宫，这是借对宫的星来看的，所以更像一种倾向，不是定数。）';
  } else {
    text += '夫妻宫和对宫都比较安静，你的感情更讲究缘分和时机，急不来，也不用急。';
  }
  const fqJi = mutStarsOf(fq, L).some(s => s.mutagen === '忌');
  const fqSha = fq.minorStars.concat(fq.adjectiveStars).some(s => (L.BAD_AUX || []).includes(s.name));
  const fqLu = mutStarsOf(fq, L).some(s => s.mutagen === '禄');
  if (fqJi) text += '有一句实在话：你这盘感情里最怕冷战和憋着不说。有事直接讲、别让对方猜，很多结当场就解开了。这只是传统说法给的提醒，日子怎么过还是看两个人怎么经营。';
  else if (fqSha) text += '相处上提醒一句：亲密关系里容易有点急脾气和小摩擦，给彼此留点缓冲、吵架不过夜，感情反而更耐用。';
  else if (fqLu) text += '感情底子相对顺，容易遇到对你好的人。顺的时候多珍惜、少折腾，就是最好的经营。';
  else text += '整体看感情底子平稳，不轰轰烈烈也不冷淡，用心经营，细水长流对你来说不是难事。';
  return text;
}

// ============ 文案生成：流年简批（今年+后两年）============
function tellYear(chart, y, T, L, seed){
  const BRANCHES = L.BRANCHES;
  const branch = BRANCHES[((y - 4) % 12 + 12) % 12];
  const p = chart.palaces.find(x => x.earthlyBranch === branch);
  const stars = p.majorStars;
  const ganzhi = L.ganzhiOfYear ? L.ganzhiOfYear(y).label : (['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'][((y-4)%10+10)%10] + branch);
  const h = hash(y + '' + seed + p.name);

  let open, money, caution, keywords, advice;
  if (stars.length){
    const lead = stars[0];
    open = pick([
      '这一年，你的精力多半会花在「' + governShort(p.name, T, L) + '」上。',
      '把这一年当成一集来看，主线是「' + governShort(p.name, T, L) + '」。',
      '这一年的关键词落在「' + governShort(p.name, T, L) + '」，很多事都会绕着它转。'
    ], h);
    open += (STAR_SCENE[lead.name] ? STAR_SCENE[lead.name].shine + '，这一年这种感觉会更明显。' : voiceOf(lead) + '。');
    if (stars.length > 1) open += '旁边还有' + stars.slice(1).map(x => x.name).join('、') + '一起发力，' + voiceOf(stars[1]) + '。';
    money = '说到钱：' + stars.map(x => WEALTH_VOICE[x.name]).filter(Boolean).join('；') + '。这是传统说法看的倾向，具体怎么花怎么赚，还是看你自己的账本。';
    const warn = stars.filter(x => x.mutagen === '忌' || isDim(x.brightness))
      .map(x => x.mutagen === '忌'
        ? x.name + '带化忌，这一年容易在某件事上钻牛角尖，卡住时先放一放'
        : x.name + '状态偏弱，量力而行，别硬撑面子');
    p.minorStars && p.minorStars.filter(x => x.mutagen === '忌').forEach(x => warn.push(x.name + '化忌，合同、文书、沟通这类细节多核对一遍'));
    caution = warn.length
      ? '提醒一句：' + warn.join('；') + '。'
      : pick(['这一年没有特别明显的坑，按自己的节奏稳步走就行。','整体看这一年比较顺，别因为顺就把步子迈太大。'], h);
    keywords = stars.map(x => (STAR_KEYWORD[x.name] || x.name)).filter(Boolean);
    advice = (STAR_SCENE[lead.name] || {}).tip || PALACE_TIP[p.name] || '';
  } else {
    open = pick(PHRASE.emptyOverall, h) + '。';
    money = '说到钱：' + pick(PHRASE.emptyMoney, h + 1) + '。';
    caution = '提醒一句：' + pick(PHRASE.emptyCaution, h + 2) + '。';
    keywords = ['顺势','借力'];
    advice = PALACE_TIP[p.name] || '这一年适合顺势而为，机会来了再发力。';
  }
  const sha = p.minorStars.concat(p.adjectiveStars).filter(x => (L.BAD_AUX || []).includes(x.name));
  if (sha.length) caution += '另外' + sha.map(x => x.name).join('、') + '在旁边添变量，行程和计划多留一点余地，防个小突发。';

  return {
    title: y + ' ' + ganzhi + '年 · 流年命宫在' + palaceName(p.name),
    open, money, caution, keywords, advice,
    monthly: L.monthlyOutline ? L.monthlyOutline(chart, y) : []
  };
}

// ============ 文案生成：总结与批语 ============
// 一句人话总览：底色 / 优势场景 / 容易卡在哪 / 一条小建议。
// 这是追加字段 overview，旧调用方不读也不受影响。
function tellOverview(chart, T, L){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const bodyPalace = chart.palaces.find(p => p.isBodyPalace);
  const stars = ming.majorStars.length ? ming.majorStars
    : ((L.findOpposite(chart, ming) || {}).majorStars || []);
  const lead = stars[0];
  const scene = lead ? STAR_SCENE[lead.name] : null;

  let headline;
  if (lead && scene){
    headline = '一句话形容你这张盘：' + (isDim(lead.brightness) ? (STAR_VOICE[lead.name] || {}).mid || voiceOf(lead) : voiceOf(lead)) + '。' + scene.shine + '——这是你最明显的底色。';
    if (stars.length > 1) headline += '再加上' + stars[1].name + '的' + (STAR_KEYWORD[stars[1].name] || '特质') + '，两种味道混在一起，就是别人眼里的你。';
    if (!ming.majorStars.length) headline += '（命宫是空宫，这是借对宫的星来看的，所以你受环境和身边人影响会比一般人明显。）';
  } else {
    headline = '你这张盘命宫比较安静，性格可塑性很强，周围是什么人、什么环境，你就容易长成什么样——选对圈子，对你比什么都重要。';
  }

  // 优势：命宫/官禄/财帛里状态最好的星所在的场景
  let strength = '';
  const focus = ['命宫','官禄','财帛'].map(n => chart.palaces.find(p => p.name === n)).filter(Boolean);
  outer: for (const pal of focus){
    for (const st of pal.majorStars){
      if (isBright(st.brightness) && STAR_SCENE[st.name]){
        strength = '你的高光时刻通常出现在' + (STAR_SCENE[st.name].where || '适合你的场合') + '，'
          + (pal.name === '命宫' ? '这是性格自带的，不用刻意装，顺着劲儿选工作和圈子就对了。' : '尤其' + st.name + '落在' + palaceName(pal.name) + '，' + governShort(pal.name, T, L) + '这块是你的加分项，值得多投入。');
        break outer;
      }
    }
  }
  if (!strength && scene) strength = '你的高光时刻通常出现在' + (scene.where || '适合你的场合') + '，状态好时多往这类场合凑。';
  if (!strength) strength = '你的优势不在某一颗星特别亮，而在整体比较均衡、适应力强，换个环境也能慢慢站稳。';

  // 卡点：优先化忌所在宫，其次命宫偏弱星
  let stuck = '', tip = '';
  let jiPalace = null, jiStar = null;
  chart.palaces.forEach(pal => mutStarsOf(pal, L).forEach(x => { if (x.mutagen === '忌' && !jiPalace){ jiPalace = pal; jiStar = x; } }));
  if (jiPalace){
    stuck = '容易卡住你的地方在「' + governShort(jiPalace.name, T, L) + '」：' + jiStar.name + '化忌落在这里，传统说法认为这是你心里最放不下、容易反复琢磨的一块。不是坏事，更多是提醒你别在这儿跟自己死磕。';
    tip = PALACE_TIP[jiPalace.name] || (scene && scene.tip) || '';
  } else if (scene){
    stuck = '容易卡住你的地方是：' + scene.stuck + '。';
    tip = scene.tip + '。';
  }
  if (bodyPalace && bodyPalace.name !== '命宫')
    headline += '另外，你后天真正想经营好的，是「' + governShort(bodyPalace.name, T, L) + '」这一块（身宫在' + palaceName(bodyPalace.name) + '）。';

  return { headline, strength, stuck, tip,
    text: [headline, strength, stuck, tip ? '给你一条小建议：' + tip : ''].filter(Boolean).join('') };
}

function tellSummary(chart, birthYear, pats, T, L, overview){
  const ming = chart.palaces.find(p => p.name === '命宫');
  const bodyPalace = chart.palaces.find(p => p.isBodyPalace);
  const stars = ming.majorStars;
  const starNames = stars.length ? stars.map(s => s.name).join('、') : '空宫（借对宫的星来看）';
  overview = overview || tellOverview(chart, T, L);

  // 总论先给人话，再补盘面信息，不再一上来报参数
  let zonglun = overview.headline;
  zonglun += '盘面上你是' + chart.fiveElementsClass + '，命宫坐' + starNames + '，身宫落在' + palaceName(bodyPalace.name) + '。';
  if (pats.length){
    const ji = pats.filter(k => (T.patterns[k] || {}).type === '吉').map(k => T.patterns[k].name);
    const xiong = pats.filter(k => (T.patterns[k] || {}).type === '凶').map(k => T.patterns[k].name);
    if (ji.length) zonglun += '盘里有' + ji.join('、') + '，算先天的加分项，好牌记得打出来。';
    if (xiong.length) zonglun += '也有' + xiong.join('、') + '要留意，提前知道就能绕着走。';
  } else {
    zonglun += '没有特别典型的格局，这很常见——日子过得好不好，更多看行运和你自己的选择，灵活应变就好。';
  }

  let xingge;
  const leadScene = stars.length ? STAR_SCENE[stars[0].name] : null;
  if (stars.length){
    xingge = stars.map(s => voiceOf(s)).join('；') + '。';
    if (leadScene) xingge += '放到生活里看：' + leadScene.shine + '；反过来，' + leadScene.stuck + '，这是你需要自己留意的。';
    xingge += stars.map(s => s.name + (isBright(s.brightness) ? '状态不错，长处藏不住' : isDim(s.brightness) ? '偏弱一点，得靠后天慢慢养，别让它带偏节奏' : '力量中等，走什么路看你后天怎么选')).join('；') + '。';
  } else {
    const opp = L.findOpposite(chart, ming);
    const oppScene = opp.majorStars.length ? STAR_SCENE[opp.majorStars[0].name] : null;
    xingge = '命宫是空宫，你的性格像块海绵，会借对宫' + (opp.majorStars.map(s => s.name).join('、') || '星曜') + '的味道：' + opp.majorStars.map(s => voiceOf(s)).join('；') + '。';
    if (oppScene) xingge += '所以选对圈子对你特别重要——' + oppScene.shine + '，在对的环境里你整个人都会亮起来。';
  }

  const nowAge = new Date().getFullYear() - birthYear + 1;
  const decList = chart.palaces.slice().sort((a,b) => a.decadal.range[0] - b.decadal.range[0]);
  const current = decList.find(p => nowAge >= p.decadal.range[0] && nowAge <= p.decadal.range[1]);
  const nextDec = decList.find(p => p.decadal.range[0] > nowAge);
  let dashi = '';
  if (current) dashi += '你现在虚岁' + nowAge + '，正走' + palaceName(current.name) + '大限（' + current.decadal.range[0] + '–' + current.decadal.range[1] + '岁），这十年的主线是「' + governShort(current.name, T, L) + '」，精力往这儿放比较顺。';
  if (nextDec) dashi += '到' + nextDec.decadal.range[0] + '岁换到' + palaceName(nextDec.name) + '大限，重心会转向「' + governShort(nextDec.name, T, L) + '」，心里先有个谱就行，不用提前焦虑。';
  const cg = chart.palaces.find(p => p.name === '官禄');
  const cb = chart.palaces.find(p => p.name === '财帛');
  const cgStars = cg.majorStars.length ? cg.majorStars : (L.findOpposite(chart, cg) || { majorStars:[] }).majorStars;
  const cbStars = cb.majorStars.length ? cb.majorStars : (L.findOpposite(chart, cb) || { majorStars:[] }).majorStars;
  dashi += '事业上，' + (cgStars.map(s => CAREER_VOICE[s.name]).filter(Boolean).join('；') || '方向比较自由，跟着兴趣和机会走') + '。';
  dashi += '赚钱上，' + (cbStars.map(s => WEALTH_VOICE[s.name]).filter(Boolean).join('；') || '财路随缘，稳中求进') + '。这些都是传统说法看的倾向，当参考就好。';

  let piyu = '';
  if (stars.length){
    const hasGoodMut = stars.some(s => ['禄','权','科'].includes(s.mutagen));
    const hasJi4 = stars.some(s => s.mutagen === '忌');
    piyu += '你的命宫是' + stars.map(s => s.name).join('、');
    if (hasGoodMut) piyu += '，又逢化吉，底子稳，顺着自己的劲儿走容易有助力';
    else if (hasJi4) piyu += '，带着化忌，执念在哪儿，成长往往也在哪儿——摔过的跟头都算数';
    else piyu += '，气机平缓，底色干净，走哪条路都走得踏实';
    piyu += '。';
  }
  piyu += '身宫在' + palaceName(bodyPalace.name) + '，后天真正想经营好的，是「' + governShort(bodyPalace.name, T, L) + '」这一块。';
  const allMut = [];
  chart.palaces.forEach(p => mutStarsOf(p, L).forEach(x => { allMut.push(x.mutagen + '（' + x.name + '在' + palaceName(p.name) + '）'); }));
  if (allMut.length) piyu += '你盘里的四化落在' + allMut.join('、') + '——化禄的地方进益、化权的地方能做主、化科的地方有名声、化忌的地方学着放下。';
  if (pats.length){
    const hasJiPat = pats.some(k => (T.patterns[k] || {}).type === '吉');
    const hasXiong = pats.some(k => (T.patterns[k] || {}).type === '凶');
    if (hasJiPat && !hasXiong) piyu += '命里有吉格，先天底子好，别骄傲也别懒，好牌要打出来才算数。';
    else if (hasXiong && !hasJiPat) piyu += '命里有凶格也不是绝路——早知道、早避开，把被动变成主动才是本事。';
    else piyu += '吉凶都有，一辈子起伏比较分明：顺的时候攒力气，逆的时候沉住气，就能一步步走稳。';
  }
  const fd = chart.palaces.find(p => p.name === '福德');
  if (mutStarsOf(fd, L).some(s => s.mutagen === '忌')) piyu += '福德带化忌，精神上容易累，养心比养身更要紧，学着放下想不开的事。';
  else if (fd.majorStars.length) piyu += '福德宫有' + fd.majorStars.map(s => s.name).join('、') + '，你的精神世界挺有料，心里始终留着一块自留地。';
  if (overview.tip) piyu += '最后给你一条小建议：' + overview.tip;
  piyu += '说到底，紫微斗数不是宿命论，它更像一张地图——路怎么走，方向盘一直在你自己手里。看清长处、避开短处，挑对自己想走的路，就很好了。';

  return { zonglun, xingge, dashi, piyu };
}

// ============ 总入口 ============
function tell(chart, birthYear, T, L){
  const nowY = new Date().getFullYear();
  const pats = L.detectPatterns(chart);
  const overview = tellOverview(chart, T, L);
  const seenSayings = new Set();
  return {
    overview,
    palaces: chart.palaces.map(p => Object.assign({ name:p.name, heavenlyStem:p.heavenlyStem, earthlyBranch:p.earthlyBranch, isBodyPalace:p.isBodyPalace, isOriginalPalace:p.isOriginalPalace }, tellPalace(p, chart, T, L, seenSayings))),
    patterns: tellPatterns(chart, T, L),
    sihua: tellSihua(chart, T, L),
    decadal: tellDecadal(chart, birthYear, T, L),
    advice: tellAdvice(chart, T, L),
    love: tellLove(chart, T, L),
    yearly: [nowY, nowY + 1, nowY + 2].map(y => tellYear(chart, y, T, L, birthYear)),
    summary: tellSummary(chart, birthYear, pats, T, L, overview)
  };
}

return { tell, tellOverview, STAR_VOICE, STAR_SCENE, STAR_KEYWORD, PALACE_TIP, PATTERN_PLAIN, PALACE_CLOSING, PALACE_FALLBACK, PALACE_ASPECT, TERM_GLOSS, glossTerms, brightLabel, isBright, isDim, palaceName };
});
