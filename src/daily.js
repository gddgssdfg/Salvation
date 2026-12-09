export const ELEMENT_IDS = { 土:'earth', 金:'metal', 木:'wood', 火:'fire', 水:'water' };
export const DIRECTIONS = { 北:-Math.PI/2, 正北:-Math.PI/2, 东北:-Math.PI/4, 东:0, 正东:0, 东南:Math.PI/4, 南:Math.PI/2, 正南:Math.PI/2, 西南:Math.PI*.75, 西:Math.PI, 正西:Math.PI, 西北:-Math.PI*.75 };
export function shanghaiDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
export function seededRandom(seed) {
  let state=2166136261;
  for(const c of seed)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
  return ()=>{state+=0x6D2B79F5;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
export function dailyRules(data) {
  const t=data?.today;
  if(!t || !/^\d{4}-\d{2}-\d{2}$/.test(t.dateText) || !ELEMENT_IDS[t.dayWuXing])throw new Error('命理数据不完整');
  const personal=ELEMENT_IDS[data.personalElement]||null;
  return {date:t.dateText, seed:`salvation-daily-v1:${t.dateText}`, element:ELEMENT_IDS[t.dayWuXing], personal,
    danger:DIRECTIONS[t.sha]??null, dangerName:t.sha||'未定', luckyName:t.caiPositionDesc||t.xiPositionDesc,
    lucky:DIRECTIONS[t.caiPositionDesc]??DIRECTIONS[t.xiPositionDesc]??null,
    mode:personal?'personal':'shared', source:data.source};
}
export const DAILY_BONUSES={earth:'气血上限 +15',metal:'武器伤害 +8%',wood:'经验吸收距离 +35',fire:'攻速 +8%',water:'每秒回蓝 +0.8'};
export function applyDailyBonus(player, element, scale=1) {
  if(element==='earth'){player.maxHp+=15*scale;player.hp+=15*scale;}
  if(element==='metal')player.damage*=1+.08*scale;
  if(element==='wood')player.magnet+=35*scale;
  if(element==='fire')player.orbitSpeed*=1+.08*scale;
  if(element==='water')player.regen+=.8*scale;
}
