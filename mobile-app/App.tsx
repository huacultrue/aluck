import React, { useEffect, useState } from "react";
declare const require: (id: string) => any;
declare const process: { env: { EXPO_PUBLIC_PREVIEW_MODE?: string } };
import { Alert, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
const { MONTHS, parseLunar, dayCn } = require("./date-utils.js");

// 沿用 Aluck 现有的本地计算引擎与共享文案层，不重写算法。
const { astro } = require("../aluck-miniprogram/lib/iztro.min.js");
const T = require("../aluck-miniprogram/lib/knowledge.js");
const L = require("../aluck-miniprogram/lib/logic.js");
const N = require("../aluck-miniprogram/lib/narrative.js");
const HISTORY_KEY = "@aluck/mobile-history:v1";
const HISTORY_LIMIT = 30;
const GLOSSARY = [
 ["命宫","整张盘的核心，代表传统紫微斗数所说的先天性格与整体格局。"],
 ["身宫","后天发展重心；命宫看先天底色，身宫看后天更容易投入的领域。"],
 ["主星","每宫的主要星曜，决定该宫在传统解读中的基本主题。"],
 ["庙·旺·利·平·陷","星曜亮度等级的传统术语，用于描述星曜在不同位置的状态。"],
 ["四化（禄权科忌）","化禄、化权、化科、化忌是传统紫微斗数的四种变化标记。"],
 ["三方四正","以本宫及其关联宫位合看整体结构的一种传统分析方法。"],
 ["大限","以十年为一段的运程划分，用来观察人生阶段主题。"],
 ["流年","按年份观察命盘变化的传统方法，不代表现实结果必然发生。"],
 ["格局","由特定星曜组合形成的传统结构，需要结合全盘与行运看待。"],
 ["命主 / 身主","命主代表传统盘法中的先天标签，身主则是另一项辅助取象。"],
 ["五行局","水二局、木三局等传统分类，与排盘及大限起算有关。"],
 ["空宫","某宫没有主星时，传统解读会结合对宫星曜一并参考。"],
 ["辅弼杂曜","文昌、文曲、左辅、右弼等辅助星曜，会补充主星的解释。"],
 ["虚岁","传统计龄方式，出生即一岁，通常按农历新年递增。"]
];
declare const __DEV__: boolean;
// 内测包通过 EXPO_PUBLIC_PREVIEW_MODE=true 开放详解章；Expo Go / 开发模式默认开放，方便真机预览。
const PREVIEW_MODE = process.env.EXPO_PUBLIC_PREVIEW_MODE === "true" || (typeof __DEV__ !== "undefined" && __DEV__);

type Screen = "home" | "ziwei" | "report" | "xiaoliuren" | "settings" | "history";
type Gender = "男" | "女";
const C = { paper:"#FAF7F1", panel:"#FFFDF9", soft:"#F6F0E5", ink:"#2A2622", ink2:"#5A5148", muted:"#94897B", line:"#E6DDCD", accent:"#3B352F", gold:"#C08A3E", good:"#55806A", goodBg:"#EEF3EA", bad:"#9C5B4A", badBg:"#F8EFEC", midBg:"#F7F0E2" };
// 索引 0..12 与 iztro 时辰对应关系不变；显示带具体钟点，现代人不用背时辰表。
const HOURS = [
 {name:"早子时",range:"0:00–0:59",note:"凌晨0点后出生，算当天"},
 {name:"丑时",range:"1:00–2:59"},{name:"寅时",range:"3:00–4:59"},{name:"卯时",range:"5:00–6:59"},
 {name:"辰时",range:"7:00–8:59"},{name:"巳时",range:"9:00–10:59"},{name:"午时",range:"11:00–12:59"},
 {name:"未时",range:"13:00–14:59"},{name:"申时",range:"15:00–16:59"},{name:"酉时",range:"17:00–18:59"},
 {name:"戌时",range:"19:00–20:59"},{name:"亥时",range:"21:00–22:59"},
 {name:"晚子时",range:"23:00–23:59",note:"夜里11点后出生，传统上按次日排盘"}
];
const hourLabel = (i:number) => HOURS[i] ? HOURS[i].name + " " + HOURS[i].range : "";
const SIX:any[] = [
 {name:"大安",tag:"平稳",tone:"good",general:"大安主大安大通，事情有根基，适合稳步推进。",items:["求事：按计划推进，适合把基础工作做扎实。","财运：以稳定积累为主，避免贪快。","感情：重在稳定沟通，细水长流。","健康：传统推演不能判断病情，身体不适请及时就医。","出行：出发前做好常规准备。","失物：先从常用位置和近期活动范围查找。"],advice:"求稳不求快，把眼前的事情做扎实。"},
 {name:"留连",tag:"缓一缓",tone:"mid",general:"留连主反复与拖延，事情可能需要多一点时间。",items:["求事：把步骤拆开，逐项跟进。","财运：关注现金流与约定细节，不因焦虑仓促决定。","感情：少猜测，多沟通，把问题说清楚。","健康：传统推演不能判断病情，身体不适请及时就医。","出行：行程预留弹性时间。","失物：扩大搜索范围，回想最后使用位置。"],advice:"慢一点、理清楚，再决定下一步。"},
 {name:"速喜",tag:"顺势",tone:"good",general:"速喜主消息与进展，适合把握眼前机会，同时确认关键细节。",items:["求事：主动沟通，及时跟进有进展的事项。","财运：先核实信息，再处理具体安排。","感情：适合表达真实想法，坦诚交流。","健康：传统推演不能判断病情，身体不适请及时就医。","出行：确认时间、交通和随身物品。","失物：可留意近期联系过的人或地方。"],advice:"有进展时积极行动，但重要事项仍要核实。"},
 {name:"赤口",tag:"谨言",tone:"bad",general:"赤口提醒沟通摩擦与意见分歧。表达前多核对事实，重要约定尽量留文字记录。",items:["求事：先明确条件和分工，避免口头误会。","财运：涉及费用、合同或转账时仔细核对。","感情：先听对方表达，避免在情绪中争执。","健康：传统推演不能判断病情，身体不适请及时就医。","出行：关注沟通和行程衔接。","失物：按步骤查找，避免因着急扩大损失。"],advice:"少一点冲动表达，多一点核对和耐心。"},
 {name:"小安",tag:"小顺",tone:"mid",general:"小安主小事渐顺，适合整理、维护和完成手头任务。",items:["求事：先完成可控的小目标。","财运：做好预算与日常管理。","感情：重视日常陪伴与细节。","健康：传统推演不能判断病情，身体不适请及时就医。","出行：提前检查路线和必需品。","失物：从家中、办公处等熟悉区域开始找。"],advice:"先把小事做好，保持稳定节奏。"},
 {name:"空亡",tag:"观望",tone:"bad",general:"空亡提醒结果可能暂时不明朗。适合补充信息、检查风险，暂缓不必要的承诺。",items:["求事：重新确认目标、条件和可行路径。","财运：警惕不明信息，避免冲动转账或担保。","感情：给彼此空间，不强求即时答复。","健康：传统推演不能判断病情，身体不适请及时就医。","出行：再次确认时间、地点和预订信息。","失物：先整理线索，避免重复无效寻找。"],advice:"先止住冲动，补齐信息，再决定是否行动。"}
];
function castNow(){const now=new Date(),h=now.getHours(),hn=Math.floor(((h+1)%24)/2)+1,ti=h===23?12:Math.floor((h+1)/2),solar=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");const chart=astro.bySolar(solar,ti,"男"),lunar=parseLunar(chart.lunarDate);if(!lunar)throw new Error("当前农历时间换算失败");const a=(lunar.month-1)%6,b=(a+lunar.day-1)%6,c=(b+hn-1)%6,branches=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];return{...SIX[c],hit:c,solarText:solar+" "+String(h).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"),lunarText:"农历"+chart.lunarDate+" · "+branches[hn-1]+"时",process:MONTHS[lunar.month-1]+dayCn(lunar.day)+" · "+branches[hn-1]+"时："+MONTHS[lunar.month-1]+"从大安起数至「"+SIX[a].name+"」；"+dayCn(lunar.day)+"从"+SIX[a].name+"起数至「"+SIX[b].name+"」；"+branches[hn-1]+"时从"+SIX[b].name+"起数至「"+SIX[c].name+"」。"};}
function Btn({label,onPress,light=false}:{label:string;onPress:()=>void;light?:boolean}){return <Pressable onPress={onPress} style={({pressed})=>[s.btn,light&&s.btnLight,pressed&&{opacity:.78}]}><Text style={[s.btnText,light&&s.btnLightText]}>{label}</Text></Pressable>}
function Pill({children,tone="default"}:{children:React.ReactNode;tone?:string}){const st=tone==="good"?s.pillGood:tone==="bad"?s.pillBad:tone==="mid"?s.pillMid:s.pillDefault;return <View style={[s.pill,st]}><Text style={s.pillText}>{children}</Text></View>}
function Heading({eyebrow,title,hint}:{eyebrow:string;title:string;hint?:string}){return <View style={s.heading}><View><Text style={s.eyebrow}>{eyebrow}</Text><Text style={s.headingTitle}>{title}</Text></View>{hint?<Text style={s.hint}>{hint}</Text>:null}</View>}
function Tab({label,symbol,active,onPress}:{label:string;symbol:string;active:boolean;onPress:()=>void}){return <Pressable onPress={onPress} style={s.tab}><Text style={[s.tabIcon,active&&s.tabSelected]}>{symbol}</Text><Text style={[s.tabText,active&&s.tabSelected]}>{label}</Text></Pressable>}

export default function App(){
 const [screen,setScreen]=useState<Screen>("home"),[gender,setGender]=useState<Gender>("男"),[calendar,setCalendar]=useState<"solar"|"lunar">("solar");
 const [solar,setSolar]=useState("1990-08-16"),[year,setYear]=useState("1990"),[month,setMonth]=useState("7"),[day,setDay]=useState("7"),[leap,setLeap]=useState(false),[hour,setHour]=useState(6);
 const [error,setError]=useState(""),[chartResult,setChartResult]=useState<any>(null),[sixResult,setSixResult]=useState<any>(null);
 const [history,setHistory]=useState<any[]>([]),[historyReady,setHistoryReady]=useState(false);
 useEffect(()=>{let active=true;AsyncStorage.getItem(HISTORY_KEY).then(raw=>{if(!active||!raw)return;const parsed=JSON.parse(raw);if(Array.isArray(parsed))setHistory(parsed);}).catch(()=>{}).finally(()=>{if(active)setHistoryReady(true);});return()=>{active=false;};},[]);
 useEffect(()=>{if(historyReady)AsyncStorage.setItem(HISTORY_KEY,JSON.stringify(history)).catch(()=>{});},[history,historyReady]);
 useEffect(()=>{
  const subscription=BackHandler.addEventListener("hardwareBackPress",()=>{
   if(screen==="home")return false;
   setScreen(screen==="report"?"ziwei":"home");
   setError("");
   return true;
  });
  return ()=>subscription.remove();
 },[screen]);
 function nav(v:Screen){setScreen(v);setError("");}
 function createChart(){
  setError("");
  try{
   let chart:any;
   if(calendar==="solar"){
    const value=solar.trim(),parts=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!parts)throw new Error("阳历日期请按 YYYY-MM-DD 格式填写");
    const yy=Number(parts[1]),mm=Number(parts[2]),dd=Number(parts[3]),check=new Date(Date.UTC(yy,mm-1,dd));
    if(check.getUTCFullYear()!==yy||check.getUTCMonth()!==mm-1||check.getUTCDate()!==dd)throw new Error("这个阳历日期不存在，请检查年月日");
    chart=astro.bySolar(value,hour,gender);
   }else{
    const y=Number(year),m=Number(month),d=Number(day);
    if(!Number.isInteger(y)||y<1900||y>2030||!Number.isInteger(m)||m<1||m>12||!Number.isInteger(d)||d<1||d>30)throw new Error("请检查农历年月日（年份范围 1900–2030）");
    chart=astro.byLunar(y+"-"+m+"-"+d,hour,gender,leap);
    const reverse=astro.bySolar(chart.solarDate,hour,gender),expected=(leap?"闰":"")+MONTHS[m-1]+dayCn(d),actual=reverse.lunarDate.split("年")[1];
    if(actual!==expected)throw new Error("这个农历日期不存在（请核对闰月和当月天数）");
   }
   const birthYear=Number(String(chart.solarDate).slice(0,4));
   const result={chart,narrative:N.tell(chart,birthYear,T,L),gender,hour};
   const entry={id:String(Date.now()),createdAt:new Date().toISOString(),solarDate:chart.solarDate,lunarDate:chart.lunarDate,gender,hour,result};
   setChartResult(result);
   setHistory(previous=>[entry,...previous.filter(x=>x.id!==entry.id)].slice(0,HISTORY_LIMIT));
   setScreen("report");
  }catch(e:any){setError(e?.message||"排盘失败，请检查输入信息");}
 }
 function restoreHistory(entry:any){setChartResult(entry.result);setScreen("report");}
 function clearHistory(){Alert.alert("清空历史记录","这会删除本机保存的全部排盘记录。",[ {text:"取消",style:"cancel"},{text:"清空",style:"destructive",onPress:()=>setHistory([])} ]);}
 function shareChart(){if(!chartResult)return;const stars=chartResult.chart.palaces.find((p:any)=>p.name==="命宫")?.majorStars||[];const text="【幸运A · 紫微命盘摘要】\n"+chartResult.chart.fiveElementsClass+" · "+(stars.map((x:any)=>x.name).join("、")||"命宫空宫")+"坐命\n\n传统民俗文化，仅供娱乐参考，不作人生决策依据。";Share.share({message:text}).catch(()=>{});}
 function createSix(){setError("");try{setSixResult(castNow());}catch(e:any){setError(e?.message||"起课失败，请稍后重试");}}
 const title=screen==="ziwei"?"紫微斗数":screen==="report"?"命盘详解":screen==="xiaoliuren"?"小六壬":screen==="settings"?"设置":screen==="history"?"历史记录":"幸运A";
 return <SafeAreaProvider><SafeAreaView style={s.app} edges={["top","bottom"]}><StatusBar barStyle="dark-content"/>
 {screen!=="home"?<View style={s.topbar}><Pressable onPress={()=>nav(screen==="report"?"ziwei":"home")} style={s.back}><Text style={s.backText}>‹</Text></Pressable><Text style={s.topTitle}>{title}</Text><Text style={s.brandMini}>A幸</Text></View>:null}

 {screen==="home"?<ScrollView contentContainerStyle={s.page}>
 <View style={s.brandRow}><View style={s.logo}><Text style={s.logoText}>A</Text></View><View><Text style={s.brandName}>幸运A</Text><Text style={s.domain}>ALUCK.CN · 传统文化参考</Text></View><View style={s.local}><Text style={s.localText}>本地计算</Text></View></View>
 <View style={s.hero}><Text style={s.heroEyebrow}>古法掌诀 · 白话解读</Text><Text style={s.heroTitle}>遇事不决，{"\n"}可问<Text style={{color:C.gold}}>A幸</Text></Text><Text style={s.heroDesc}>把传统术数讲得简单一点。排盘在设备本地完成，生辰资料不上传。</Text><View style={s.metrics}><View style={s.metric}><Text style={s.metricNum}>01</Text><Text style={s.metricLabel}>紫微命盘</Text></View><View style={s.metricRule}/><View style={s.metric}><Text style={s.metricNum}>02</Text><Text style={s.metricLabel}>小六壬起课</Text></View><View style={s.metricRule}/><View style={s.metric}><Text style={s.metricNum}>0</Text><Text style={s.metricLabel}>生辰上传</Text></View></View></View>
 <Heading eyebrow="TOOLS / 工具" title="选择一项开始" hint="两种方式 · 各有侧重"/>
 <Pressable onPress={()=>nav("ziwei")} style={s.card}><View style={s.cardTop}><Text style={s.cardNo}>01 / 命盘</Text><View style={s.glyph}><Text style={s.glyphText}>紫</Text></View></View><Text style={s.cardTitle}>紫微斗数 · 命盘详解</Text><Text style={s.cardDesc}>输入出生日期与时辰，生成十二宫命盘。星曜、四化、大限与流年，都用白话说明。</Text><View style={s.pills}><Pill>十二宫</Pill><Pill>格局鉴定</Pill><Pill>四化主线</Pill></View><View style={s.cardFoot}><Text style={s.hint}>阳历 / 农历 · 男女命盘</Text><Text style={s.link}>开始排盘 →</Text></View></Pressable>
 <Pressable onPress={()=>nav("xiaoliuren")} style={s.card}><View style={s.cardTop}><Text style={s.cardNo}>02 / 一事一测</Text><View style={s.glyph}><Text style={s.glyphText}>壬</Text></View></View><Text style={s.cardTitle}>小六壬 · 即时起课</Text><Text style={s.cardDesc}>读取当前时间自动起课，展示三传过程、六宫落点与分类参考。</Text><View style={s.pills}><Pill>当前时辰</Pill><Pill>六宫落断</Pill><Pill>行事提醒</Pill></View><View style={s.cardFoot}><Text style={s.hint}>无需填写表单</Text><Text style={s.link}>现在起课 →</Text></View></Pressable>
 <View style={s.notice}><Text style={s.noticeTitle}>使用提醒</Text><Text style={s.noticeText}>幸运A 是传统民俗文化娱乐参考工具，不替代医疗、法律、财务等专业意见，也不应作为重大人生决策的唯一依据。</Text></View><Text style={s.footer}>幸运A · aluck.cn · 让传统术语更容易看懂</Text>
 </ScrollView>:null}

 {screen==="ziwei"?<KeyboardAvoidingView style={s.flex} behavior={Platform.OS==="ios"?"padding":undefined}><ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
 <Text style={s.eyebrow}>ZIWEI / 紫微斗数</Text><Text style={s.pageTitle}>从出生信息，{"\n"}排出你的命盘</Text><Text style={s.pageIntro}>资料仅用于本次本地计算，不会上传到服务器。</Text>
 <View style={s.form}><Text style={s.label}>历法</Text><View style={s.segment}><Pressable onPress={()=>setCalendar("solar")} style={[s.segmentItem,calendar==="solar"&&s.segmentOn]}><Text style={[s.segmentText,calendar==="solar"&&s.segmentTextOn]}>阳历</Text></Pressable><Pressable onPress={()=>setCalendar("lunar")} style={[s.segmentItem,calendar==="lunar"&&s.segmentOn]}><Text style={[s.segmentText,calendar==="lunar"&&s.segmentTextOn]}>农历</Text></Pressable></View>
 {calendar==="solar"?<View style={s.field}><Text style={s.label}>出生日期</Text><TextInput value={solar} onChangeText={setSolar} placeholder="1990-08-16" placeholderTextColor={C.muted} style={s.input} keyboardType="numbers-and-punctuation"/><Text style={s.helper}>格式：YYYY-MM-DD，例如 1990-08-16</Text></View>:<View style={s.field}><Text style={s.label}>农历出生日期</Text><View style={s.dateRow}><TextInput value={year} onChangeText={setYear} style={[s.input,s.dateInput]} keyboardType="number-pad" placeholder="年份"/><TextInput value={month} onChangeText={setMonth} style={[s.input,s.dateInput]} keyboardType="number-pad" placeholder="月份"/><TextInput value={day} onChangeText={setDay} style={[s.input,s.dateInput]} keyboardType="number-pad" placeholder="日期"/></View><Pressable onPress={()=>setLeap(!leap)} style={s.checkRow}><View style={[s.checkbox,leap&&s.checkboxOn]}>{leap?<Text style={s.checkMark}>✓</Text>:null}</View><Text style={s.helper}>闰月</Text></Pressable></View>}
 <View style={s.field}><Text style={s.label}>性别</Text><View style={s.segment}>{(["男","女"] as Gender[]).map(v=><Pressable key={v} onPress={()=>setGender(v)} style={[s.segmentItem,gender===v&&s.segmentOn]}><Text style={[s.segmentText,gender===v&&s.segmentTextOn]}>{v}</Text></Pressable>)}</View></View>
 <View style={s.field}><Text style={s.label}>出生时间（选你出生的钟点段就行）</Text><View style={s.hourGrid}>{HOURS.map((v,i)=><Pressable key={v.name} onPress={()=>setHour(i)} style={[s.hourItem,hour===i&&s.hourOn]}><Text style={[s.hourText,hour===i&&s.hourTextOn]}>{v.name}</Text><Text style={[s.hourRange,hour===i&&s.hourTextOn]}>{v.range}</Text></Pressable>)}</View><Text style={s.helper}>不知道时辰没关系，按出生证明或家人记得的大概钟点选。特别注意两个子时：凌晨0:00–0:59是「早子时」，算当天；夜里23:00–23:59是「晚子时」，传统上按次日排盘，别选反。</Text>{HOURS[hour]?.note?<Text style={s.hourNote}>你选的是{HOURS[hour].name}（{HOURS[hour].range}）：{HOURS[hour].note}。</Text>:null}</View>
 {error?<Text style={s.error}>{error}</Text>:null}<Btn label="生成命盘 →" onPress={createChart}/><Text style={s.footnote}>排盘引擎：iztro v2.6.5 · 本地离线计算</Text>
 </View></ScrollView></KeyboardAvoidingView>:null}

 {screen==="report"&&chartResult?<ScrollView contentContainerStyle={s.page}>
 <View style={s.reportHero}><Text style={s.eyebrow}>YOUR CHART / 命盘摘要</Text><Text style={s.reportTitle}>命盘已生成</Text><Text style={s.reportSub}>{chartResult.chart.solarDate}{chartResult.hour!=null?" · "+hourLabel(chartResult.hour):""} · {chartResult.gender}命 · {chartResult.chart.lunarDate}</Text><View style={s.pills}><Pill>{chartResult.chart.fiveElementsClass}</Pill><Pill>命主 {chartResult.chart.soul}</Pill><Pill>身主 {chartResult.chart.body}</Pill><Pill>{chartResult.chart.zodiac}年</Pill></View></View>
 <Heading eyebrow="OVERVIEW / 总览" title="先看整体"/>
 {chartResult.narrative.overview?<View style={s.content}><Text style={s.contentTitle}>一句话看懂这张盘</Text><Text style={s.body}>{chartResult.narrative.overview.headline}</Text><Text style={s.body}>{chartResult.narrative.overview.strength}</Text>{chartResult.narrative.overview.stuck?<Text style={s.body}>{chartResult.narrative.overview.stuck}</Text>:null}{chartResult.narrative.overview.tip?<Text style={s.closing}>给你一条小建议：{chartResult.narrative.overview.tip}</Text>:null}</View>:null}
 <View style={s.content}><Text style={s.contentTitle}>命盘基础信息</Text><Text style={s.body}>{chartResult.chart.fiveElementsClass} · 命主 {chartResult.chart.soul} · 身主 {chartResult.chart.body} · {chartResult.chart.zodiac}年</Text><Text style={s.body}>命宫主星：{(chartResult.chart.palaces.find((p:any)=>p.name==="命宫")?.majorStars||[]).map((x:any)=>x.name).join("、")||"空宫（参考对宫星曜）"}</Text><Text style={s.helper}>十二宫、格局、四化和大限为免费内容；详解章节按产品正式解锁规则开放。</Text></View>
 <Btn label="分享命盘摘要" light onPress={shareChart}/>
 <Heading eyebrow="TWELVE PALACES / 十二宫" title="逐宫看细节" hint="共 12 宫"/>
 {chartResult.chart.palaces.map((p:any)=>{const d=chartResult.narrative.palaces.find((x:any)=>x.name===p.name)||{};const stars=(p.majorStars||[]).map((x:any)=>x.name+(x.brightness?" · "+x.brightness:"")+(x.mutagen?" · 化"+x.mutagen:"")).join("　");return <View key={p.name} style={s.palace}><View style={s.palaceHead}><Text style={s.palaceName}>{p.name==="命宫"?"命宫":p.name+"宫"}</Text><Text style={s.palaceBranch}>{p.heavenlyStem}{p.earthlyBranch}</Text>{p.isBodyPalace?<Pill>身宫</Pill>:null}</View><Text style={s.starLine}>{stars||"空宫 · 参考对宫星曜"}</Text>{(d.starTexts||[]).map((v:string,i:number)=><Text key={i} style={s.body}>{v}</Text>)}{d.pros?.length?<Text style={s.pros}>顺手的地方：{d.pros.join("；")}。</Text>:null}{d.cons?.length?<Text style={s.cons}>要留神的：{d.cons.join("；")}。</Text>:null}{d.auxText?<Text style={s.helper}>{d.auxText}</Text>:null}{d.organText?<Text style={s.helper}>{d.organText}</Text>:null}{d.closing?<Text style={s.closing}>{d.closing}</Text>:null}{d.advice?<Text style={s.helper}>小建议：{d.advice}</Text>:null}</View>})}
 {chartResult.narrative.patterns?<><Heading eyebrow="PATTERNS / 格局" title="格局鉴定"/><View style={s.content}><Text style={s.body}>{chartResult.narrative.patterns.intro}</Text>{chartResult.narrative.patterns.items.map((item:any,i:number)=><View key={i} style={s.subSection}><View style={s.inlineHead}><Text style={s.contentTitle}>{item.name}</Text><Pill tone={item.type==="吉"?"good":"bad"}>{item.type}格</Pill></View><Text style={s.body}>{item.text}</Text></View>)}</View></>:null}
 {chartResult.narrative.sihua?<><Heading eyebrow="SIHUA / 四化" title="四化主线"/><View style={s.content}><Text style={s.body}>{chartResult.narrative.sihua.intro}</Text>{chartResult.narrative.sihua.lines.map((line:any,i:number)=><View key={i} style={s.subSection}><Text style={s.contentTitle}>{line.title}</Text><Text style={s.body}>{line.text}</Text></View>)}</View></>:null}
 {chartResult.narrative.decadal?<><Heading eyebrow="DECADAL / 大限" title="十年大限"/><View style={s.content}><Text style={s.body}>{chartResult.narrative.decadal.intro}</Text>{chartResult.narrative.decadal.items.map((item:any,i:number)=><View key={i} style={[s.decadeRow,item.isNow&&s.decadeCurrent]}><Text style={s.contentTitle}>{item.range[0]}–{item.range[1]}岁 · {item.palace}</Text>{item.isNow?<Pill tone="good">当前</Pill>:null}<Text style={s.body}>主题：{item.theme}</Text><Text style={s.starLine}>{item.stars.length?item.stars.join(" · "):"空宫"}</Text></View>)}{chartResult.narrative.decadal.currentDetail?<View style={s.subSection}><Text style={s.contentTitle}>{chartResult.narrative.decadal.currentDetail.title}</Text><Text style={s.body}>{chartResult.narrative.decadal.currentDetail.text}</Text>{chartResult.narrative.decadal.currentDetail.pros?.length?<Text style={s.pros}>这十年的助力：{chartResult.narrative.decadal.currentDetail.pros.join("；")}。</Text>:null}{chartResult.narrative.decadal.currentDetail.cons?.length?<Text style={s.cons}>这十年要留神的：{chartResult.narrative.decadal.currentDetail.cons.join("；")}。</Text>:null}{chartResult.narrative.decadal.currentDetail.advice?<Text style={s.closing}>小建议：{chartResult.narrative.decadal.currentDetail.advice}</Text>:null}</View>:null}</View></>:null}
 {PREVIEW_MODE?<><View style={s.notice}><Text style={s.noticeTitle}>内测体验模式</Text><Text style={s.noticeText}>详解章节目前为内测体验开放。正式版本会按 Aluck 的解锁规则接入支付服务；此内测开关仅用于测试，不代表已经开通收款。</Text></View>
 <Heading eyebrow="SUMMARY / 总结" title="总结与批语"/><View style={s.content}><Text style={s.contentTitle}>命格总论</Text><Text style={s.body}>{chartResult.narrative.summary.zonglun}</Text><View style={s.separator}/><Text style={s.contentTitle}>性格特质</Text><Text style={s.body}>{chartResult.narrative.summary.xingge}</Text><View style={s.separator}/><Text style={s.contentTitle}>一生大势</Text><Text style={s.body}>{chartResult.narrative.summary.dashi}</Text><View style={s.separator}/><Text style={s.contentTitle}>总结与批语</Text><Text style={s.body}>{chartResult.narrative.summary.piyu}</Text></View>
 {chartResult.narrative.advice?<><Heading eyebrow="ADVICE / 方向" title="适合方向与避坑"/><View style={s.content}><Text style={s.contentTitle}>适合尝试</Text>{chartResult.narrative.advice.suit.map((v:string,i:number)=><Text key={i} style={s.body}>· {v}</Text>)}<View style={s.separator}/><Text style={s.contentTitle}>需要留意</Text>{chartResult.narrative.advice.avoid.map((v:string,i:number)=><Text key={i} style={s.body}>· {v}</Text>)}</View></>:null}
 {chartResult.narrative.love?<><Heading eyebrow="LOVE / 感情" title="感情小结"/><View style={s.content}><Text style={s.body}>{chartResult.narrative.love}</Text></View></>:null}
 {chartResult.narrative.yearly?.length?<><Heading eyebrow="YEARLY / 流年" title="近三年参考"/>{chartResult.narrative.yearly.map((item:any,i:number)=><View key={i} style={s.content}><Text style={s.contentTitle}>{item.title}</Text><Text style={s.body}>{item.open}</Text><Text style={s.body}>{item.money}</Text><Text style={s.body}>{item.caution}</Text>{item.advice?<Text style={s.closing}>这一年的小建议：{item.advice}。</Text>:null}<Text style={s.starLine}>关键词：{(item.keywords||[]).join(" · ")}</Text>{item.monthly?.length?<Text style={s.helper}>流月：{item.monthly.map((m:any)=>m.month+"月·"+m.tone).join(" / ")}</Text>:null}</View>)}</>:null}
  <Heading eyebrow="GLOSSARY / 术语" title="术语速查"/><View style={s.content}>{GLOSSARY.map((item:any,i:number)=><View key={i} style={s.subSection}><Text style={s.contentTitle}>{item[0]}</Text><Text style={s.body}>{item[1]}</Text></View>)}</View>
 </>:<View style={s.lockedCard}><Text style={s.lockedTitle}>详解章节 · 第五至第八章</Text><Text style={s.body}>包括适合方向与避坑、感情小结、流年简批、总结批语和术语速查。正式版启用支付服务后可在此解锁。</Text><Text style={s.lockedHint}>当前商店版暂不提供付费解锁。</Text></View>}
 <View style={s.notice}><Text style={s.noticeTitle}>阅读提醒</Text><Text style={s.noticeText}>紫微斗数属于传统民俗文化。报告只用于文化体验与自我观察，不预测或决定现实结果。</Text></View><Btn label="重新排盘" light onPress={()=>nav("ziwei")}/>
 </ScrollView>:null}

 {screen==="xiaoliuren"?<ScrollView contentContainerStyle={s.page}>
 <Text style={s.eyebrow}>XIAO LIU REN / 小六壬</Text><Text style={s.pageTitle}>一事一测，{"\n"}从当下开始</Text><Text style={s.pageIntro}>根据当前时间起课，展示月、日、时三传的推演过程。</Text>
 <View style={s.timeCard}><Text style={s.label}>当前时间</Text><Text style={s.timeValue}>{sixResult?sixResult.solarText:"点击起课后读取"}</Text><Text style={s.helper}>{sixResult?sixResult.lunarText:"无需输入生日或其他资料"}</Text><Btn label="现在起课 →" onPress={createSix}/></View>
 <Heading eyebrow="SIX PALACES / 六宫" title="六宫落点"/>
 <View style={s.sixGrid}>{SIX.map((p,i)=><View key={p.name} style={[s.sixCell,sixResult?.hit===i&&s.sixActive]}><Text style={s.sixIndex}>0{i+1}</Text><Text style={s.sixName}>{p.name}</Text><Text style={s.sixHint}>{p.tag}</Text>{sixResult?.hit===i?<Text style={s.hit}>本课落宫</Text>:null}</View>)}</View>
 {error?<Text style={s.error}>{error}</Text>:null}
 {sixResult?<View style={s.resultHero}><Text style={s.eyebrow}>本次起课结果</Text><Text style={s.resultName}>{sixResult.name}</Text><Pill tone={sixResult.tone}>{sixResult.tag}</Pill><Text style={s.body}>{sixResult.general}</Text><View style={s.separator}/><Text style={s.contentTitle}>三传过程</Text><Text style={s.body}>{sixResult.process}</Text><View style={s.separator}/><Text style={s.contentTitle}>分类参考</Text>{sixResult.items.map((v:string,i:number)=><Text key={i} style={s.listText}>{v}</Text>)}<View style={s.separator}/><Text style={s.contentTitle}>行事建议</Text><Text style={s.body}>{sixResult.advice}</Text></View>:<View style={s.notice}><Text style={s.noticeTitle}>准备好了</Text><Text style={s.noticeText}>点击“现在起课”，应用会在本机读取当前时间并计算结果，不会上传个人资料。</Text></View>}
 <Text style={s.footnote}>小六壬为传统民俗推演，仅供娱乐参考。</Text>
 </ScrollView>:null}

 {screen==="settings"?<ScrollView contentContainerStyle={s.page}><Text style={s.eyebrow}>PREFERENCES / 偏好</Text><Text style={s.pageTitle}>简单、安心地使用</Text><Text style={s.pageIntro}>账号和云端同步暂不启用；个人排盘资料只保存在本机。</Text>
 <View style={s.content}><Text style={s.contentTitle}>隐私说明</Text><Text style={s.body}>排盘和起课在设备本地完成。历史记录存放在本机应用存储空间，不会上传到服务器；你可以随时在历史记录页面清空。</Text><View style={s.separator}/><Text style={s.contentTitle}>计算引擎</Text><Text style={s.body}>紫微斗数排盘使用 iztro v2.6.5。知识库与白话解读沿用 Aluck 仓库的共享逻辑。</Text><View style={s.separator}/><Text style={s.contentTitle}>联系与反馈</Text><Text style={s.body}>hello@aluck.cn</Text><Btn label="查看历史排盘记录" light onPress={()=>nav("history")}/></View>
 <View style={s.notice}><Text style={s.noticeTitle}>免责声明</Text><Text style={s.noticeText}>内容属于传统民俗文化娱乐参考，不替代医疗、法律、财务等专业建议，不作为重大决策依据。</Text></View><Text style={s.footer}>幸运A · aluck.cn · App 内测原型</Text></ScrollView>:null}

 {screen==="history"?<ScrollView contentContainerStyle={s.page}><Text style={s.eyebrow}>LOCAL HISTORY / 本机记录</Text><Text style={s.pageTitle}>历史排盘</Text><Text style={s.pageIntro}>最近 {HISTORY_LIMIT} 条记录只保存在这台设备上。点击记录可重新打开报告。</Text>
 <View style={s.historyHeader}><Text style={s.contentTitle}>共 {history.length} 条记录</Text>{history.length>0?<Pressable onPress={clearHistory}><Text style={s.dangerLink}>清空记录</Text></Pressable>:null}</View>
 {history.length===0?<View style={s.notice}><Text style={s.noticeTitle}>暂时没有记录</Text><Text style={s.noticeText}>完成一次紫微排盘后，记录会自动保存在本机。</Text><Btn label="现在去排盘" onPress={()=>nav("ziwei")}/></View>:history.map((item:any)=><Pressable key={item.id} onPress={()=>restoreHistory(item)} style={s.historyItem}><View style={s.historyItemTop}><Text style={s.historyDate}>{new Date(item.createdAt).toLocaleString("zh-CN")}</Text><Pill>{item.gender}命</Pill></View><Text style={s.historyBirth}>{item.solarDate}{item.hour!=null?" · "+hourLabel(item.hour):""} · 农历{item.lunarDate}</Text><Text style={s.historySummary} numberOfLines={3}>{item.result?.narrative?.summary?.zonglun||"命盘记录"}</Text><Text style={s.link}>打开报告 →</Text></Pressable>)}
 <Text style={s.footnote}>卸载应用或清除应用数据后，本机历史记录可能一并删除。</Text></ScrollView>:null}

 {screen!=="report"?<View style={s.tabs}><Tab label="首页" symbol="⌂" active={screen==="home"} onPress={()=>nav("home")}/><Tab label="紫微" symbol="紫" active={screen==="ziwei"} onPress={()=>nav("ziwei")}/><Tab label="小六壬" symbol="壬" active={screen==="xiaoliuren"} onPress={()=>nav("xiaoliuren")}/><Tab label="设置" symbol="⚙" active={screen==="settings"} onPress={()=>nav("settings")}/></View>:null}
 </SafeAreaView></SafeAreaProvider>;
}

const s=StyleSheet.create({
 app:{flex:1,backgroundColor:C.paper},flex:{flex:1},page:{paddingHorizontal:20,paddingTop:18,paddingBottom:30},
 topbar:{height:54,paddingHorizontal:20,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderBottomColor:C.line,backgroundColor:C.paper},back:{width:38},backText:{fontSize:34,color:C.ink,lineHeight:36,fontWeight:"300"},topTitle:{fontSize:16,fontWeight:"700",color:C.ink},brandMini:{width:38,textAlign:"right",color:C.gold,fontWeight:"700"},
 brandRow:{flexDirection:"row",alignItems:"center",marginBottom:26},logo:{width:42,height:42,borderRadius:13,backgroundColor:C.accent,alignItems:"center",justifyContent:"center",marginRight:11},logoText:{color:C.panel,fontSize:24,fontFamily:"serif",fontWeight:"700"},brandName:{fontSize:18,fontWeight:"700",color:C.ink,letterSpacing:1},domain:{fontSize:9,color:C.muted,letterSpacing:1,marginTop:3},local:{marginLeft:"auto",borderWidth:1,borderColor:C.line,borderRadius:20,paddingHorizontal:10,paddingVertical:5},localText:{fontSize:10,color:C.good,fontWeight:"600"},
 hero:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:22,padding:22,marginBottom:26},heroEyebrow:{textAlign:"center",fontSize:11,color:C.muted,letterSpacing:1.5,marginBottom:13},heroTitle:{textAlign:"center",fontSize:35,lineHeight:48,fontFamily:"serif",color:C.ink},heroDesc:{fontSize:13,lineHeight:23,color:C.ink2,textAlign:"center",marginTop:12},metrics:{flexDirection:"row",alignItems:"center",justifyContent:"space-around",borderTopWidth:1,borderTopColor:C.line,marginTop:20,paddingTop:15},metric:{alignItems:"center"},metricNum:{fontSize:19,fontFamily:"serif",color:C.ink},metricLabel:{fontSize:10,color:C.muted,marginTop:3},metricRule:{height:26,width:1,backgroundColor:C.line},
 heading:{flexDirection:"row",alignItems:"flex-end",justifyContent:"space-between",marginTop:5,marginBottom:13},eyebrow:{fontSize:9,color:C.gold,fontWeight:"700",letterSpacing:1.5,marginBottom:5},headingTitle:{fontSize:21,color:C.ink,fontFamily:"serif",letterSpacing:1},hint:{fontSize:10,color:C.muted,paddingBottom:3},
 card:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:18,padding:18,marginBottom:14},cardTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},cardNo:{fontSize:11,fontWeight:"700",color:C.gold,letterSpacing:1},glyph:{width:46,height:46,borderWidth:1,borderColor:C.line,borderRadius:13,alignItems:"center",justifyContent:"center"},glyphText:{fontSize:22,color:C.ink,fontFamily:"serif"},cardTitle:{fontSize:19,fontWeight:"700",color:C.ink},cardDesc:{fontSize:13,lineHeight:22,color:C.ink2,marginTop:7},pills:{flexDirection:"row",flexWrap:"wrap",gap:6,marginTop:13},pill:{alignSelf:"flex-start",borderWidth:1,borderColor:C.line,borderRadius:7,paddingHorizontal:9,paddingVertical:5},pillDefault:{backgroundColor:C.soft},pillGood:{backgroundColor:C.goodBg,borderColor:"#D5E2D2"},pillBad:{backgroundColor:C.badBg,borderColor:"#EBD8D1"},pillMid:{backgroundColor:C.midBg,borderColor:"#E9DFC9"},pillText:{fontSize:10,color:C.ink2},cardFoot:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderTopWidth:1,borderTopColor:C.line,marginTop:15,paddingTop:12},link:{fontSize:12,fontWeight:"700",color:C.accent},
 notice:{backgroundColor:C.soft,borderWidth:1,borderColor:C.line,borderRadius:14,padding:15,marginTop:14},noticeTitle:{fontSize:13,fontWeight:"700",color:C.ink,marginBottom:6},noticeText:{fontSize:12,lineHeight:20,color:C.ink2},footer:{fontSize:10,color:C.muted,textAlign:"center",marginTop:24},
 pageTitle:{fontSize:28,lineHeight:40,fontFamily:"serif",color:C.ink,marginTop:6},pageIntro:{fontSize:12,lineHeight:20,color:C.muted,marginTop:8,marginBottom:18},
 form:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:18,padding:18},label:{fontSize:13,fontWeight:"700",color:C.ink,marginBottom:9},segment:{flexDirection:"row",backgroundColor:C.soft,borderRadius:11,padding:4},segmentItem:{flex:1,alignItems:"center",paddingVertical:10,borderRadius:8},segmentOn:{backgroundColor:C.accent},segmentText:{fontSize:13,color:C.ink2},segmentTextOn:{color:C.panel,fontWeight:"700"},field:{marginTop:18},input:{height:47,borderWidth:1,borderColor:C.line,borderRadius:10,paddingHorizontal:12,color:C.ink,backgroundColor:C.panel,fontSize:14},helper:{fontSize:11,color:C.muted,marginTop:7},dateRow:{flexDirection:"row",gap:8},dateInput:{flex:1,minWidth:0},checkRow:{flexDirection:"row",alignItems:"center",gap:8,marginTop:12},checkbox:{width:18,height:18,borderRadius:5,borderWidth:1,borderColor:C.line,alignItems:"center",justifyContent:"center"},checkboxOn:{backgroundColor:C.accent,borderColor:C.accent},checkMark:{fontSize:12,color:C.panel},hourGrid:{flexDirection:"row",flexWrap:"wrap",gap:8},hourItem:{width:"48%",minHeight:52,borderRadius:10,borderWidth:1,borderColor:C.line,backgroundColor:C.panel,alignItems:"center",justifyContent:"center",paddingVertical:8},hourOn:{backgroundColor:C.accent,borderColor:C.accent},hourText:{fontSize:14,fontWeight:"600",color:C.ink2},hourRange:{fontSize:12,color:C.muted,marginTop:2},hourNote:{fontSize:12,lineHeight:19,color:C.gold,marginTop:8},hourTextOn:{color:C.panel,fontWeight:"700"},btn:{height:48,borderRadius:24,backgroundColor:C.accent,alignItems:"center",justifyContent:"center",marginTop:20},btnText:{fontSize:14,fontWeight:"700",color:C.panel},btnLight:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line},btnLightText:{color:C.ink},footnote:{fontSize:10,color:C.muted,textAlign:"center",marginTop:12},error:{fontSize:12,color:C.bad,marginTop:14},
 subSection:{marginTop:10,paddingTop:10,borderTopWidth:1,borderTopColor:C.line},inlineHead:{flexDirection:"row",alignItems:"center",gap:8},decadeRow:{paddingVertical:9,borderBottomWidth:1,borderBottomColor:C.line},decadeCurrent:{backgroundColor:C.soft,borderRadius:10,paddingHorizontal:10},reportHero:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:18,padding:18,marginBottom:20},reportTitle:{fontSize:26,fontFamily:"serif",color:C.ink},reportSub:{fontSize:11,color:C.muted,marginTop:7},content:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:16,marginBottom:14},contentTitle:{fontSize:14,fontWeight:"700",color:C.accent,marginBottom:7},body:{fontSize:13,lineHeight:22,color:C.ink2,marginBottom:8},separator:{height:1,backgroundColor:C.line,marginVertical:10},palace:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:14,padding:14,marginBottom:10},palaceHead:{flexDirection:"row",alignItems:"center",gap:9},palaceName:{fontSize:15,fontWeight:"700",color:C.ink},palaceBranch:{fontSize:11,color:C.muted,marginRight:"auto"},starLine:{fontSize:12,color:C.gold,fontWeight:"600",marginVertical:9},pros:{fontSize:12,lineHeight:20,color:C.good,backgroundColor:C.goodBg,padding:9,borderRadius:8,marginTop:7},cons:{fontSize:12,lineHeight:20,color:C.bad,backgroundColor:C.badBg,padding:9,borderRadius:8,marginTop:7},closing:{fontSize:12,lineHeight:20,color:C.ink2,backgroundColor:C.soft,padding:10,borderRadius:8,marginTop:8},
 timeCard:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:18,marginTop:18},timeValue:{fontSize:20,fontFamily:"serif",color:C.ink,marginBottom:5},sixGrid:{flexDirection:"row",flexWrap:"wrap",gap:9,marginBottom:12},sixCell:{width:"31%",minHeight:92,borderWidth:1,borderColor:C.line,borderRadius:12,backgroundColor:C.panel,padding:10},sixActive:{borderWidth:2,borderColor:C.gold,backgroundColor:C.soft},sixIndex:{fontSize:9,color:C.muted},sixName:{fontSize:18,fontFamily:"serif",color:C.ink,marginTop:5},sixHint:{fontSize:10,color:C.muted,marginTop:2},hit:{fontSize:9,color:C.gold,fontWeight:"700",marginTop:5},resultHero:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:17,marginTop:12},resultName:{fontSize:33,fontFamily:"serif",color:C.ink,marginVertical:5},listText:{fontSize:12,lineHeight:21,color:C.ink2,marginBottom:6},
 lockedCard:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:18,marginTop:16,marginBottom:14},lockedTitle:{fontSize:16,fontWeight:"700",color:C.ink,marginBottom:8},lockedHint:{fontSize:11,color:C.muted,marginTop:8}, historyHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:14,marginBottom:8},dangerLink:{fontSize:12,color:C.bad,fontWeight:"700"},historyItem:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:14,padding:15,marginBottom:10},historyItemTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},historyDate:{fontSize:10,color:C.muted},historyBirth:{fontSize:13,color:C.ink,fontWeight:"700",marginTop:9},historySummary:{fontSize:12,lineHeight:20,color:C.ink2,marginTop:8,marginBottom:8}, tabs:{height:64,borderTopWidth:1,borderTopColor:C.line,backgroundColor:C.panel,flexDirection:"row",alignItems:"center",justifyContent:"space-around"},tab:{flex:1,alignItems:"center",justifyContent:"center",gap:3},tabIcon:{fontSize:17,color:C.muted},tabText:{fontSize:10,color:C.muted},tabSelected:{color:C.accent,fontWeight:"700"}
});