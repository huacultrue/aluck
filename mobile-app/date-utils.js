const MONTHS = ["正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","冬月","腊月"];
const MONTH_NUMBER = {
  正: 1, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7,
  八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12, 冬: 11, 腊: 12
};
const NUMBER = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

function parseLunar(value) {
  const match = String(value).match(/年(闰)?(.+?)月(.+)$/);
  if (!match) return null;

  const month = MONTH_NUMBER[match[2]];
  const dayText = match[3];
  let day = 0;

  if (dayText === "三十") day = 30;
  else if (dayText === "二十") day = 20;
  else if (dayText === "初十" || dayText === "十") day = 10;
  else if (dayText.startsWith("初")) day = NUMBER[dayText.slice(1)] || 0;
  else if (dayText.startsWith("十")) day = 10 + (NUMBER[dayText.slice(1)] || 0);
  else if (dayText.startsWith("廿")) day = 20 + (NUMBER[dayText.slice(1)] || 0);

  if (!month || day < 1 || day > 30) return null;
  return { month, day, leap: Boolean(match[1]) };
}

function dayCn(value) {
  const n = Number(value);
  const digits = ["一","二","三","四","五","六","七","八","九","十"];
  if (!Number.isInteger(n) || n < 1 || n > 30) return "";
  if (n <= 10) return "初" + digits[n - 1];
  if (n < 20) return "十" + digits[n - 11];
  if (n === 20) return "二十";
  if (n < 30) return "廿" + digits[n - 21];
  return "三十";
}

module.exports = { MONTHS, parseLunar, dayCn };
