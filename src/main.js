import {CYCLE_STYLES,cycleStyle} from './cycle-styles.js';
import {creditCurrency} from './currency.js';
import {nextChapter,recordChapterClear,claimFirstClears,FIRST_CLEAR_REWARDS,hasChapterClear,offhandUnlocked,cycleReady,advanceCycle,CYCLE_HP,recentCase} from './chapter-progress.js';
import {drawEncounterIcon} from './encounter-icons.js';
import {previewOutcome,describeChanges} from './encounters.js';
import {MEDICINES} from './medicine.js';
import {FORGE_COSTS,FORGE_TRAITS,buyForge} from './progression.js';
import { soundCue, SoundLimiter } from './sound.js';
import { Tutorial, LESSONS } from './tutorial.js';
import { shanghaiDate, seededRandom, dailyRules, DAILY_BONUSES } from './daily.js';
import {MARK_AFTERGLOW,firstThreateningMark,markName} from './ground-danger.js';
import { orbitHint, storyFor, resultMelody, drawTaiji } from './presentation.js';
import { Game, ELEMENTS, STATS, TALENTS, emptySave, sanitizeSave, elementsFor, buyStat, buyTalent } from './core.js';
import {TECHNIQUES} from './weapon-techniques.js';
import { WEAPONS, weaponById, SKILL_KEYS } from './weapons.js';
import { resonanceFor, ELEMENT_EFFECTS } from './elements.js';

import {mapName,trackable,trackPoint,currentRoute} from './map-route.js';
import { render, drawMap } from './renderer.js';
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const GUIDE_KEY='salvation.tutorial.v1';
let guide=null,guideDone=false;
try{guideDone=localStorage.getItem(GUIDE_KEY)==='done';}catch{}
function updateGuide(){
 const step=guide?.current;
 $('tutorial').hidden=screen!=='playing'||!step;
 if(step){$('tutorial-title').textContent=(LESSONS.indexOf(step)+1)+' / '+LESSONS.length+' · '+step.title;$('tutorial-text').textContent=step.text;}
 if(guide&&!step&&!guideDone){guideDone=true;try{localStorage.setItem(GUIDE_KEY,'done');}catch{} }
}
$('tutorial-skip').onclick=()=>{guide?.skip();updateGuide();};
$('tutorial-restart').onclick=()=>{guide=new Tutorial();guideDone=false;guide.sample(game.player);try{localStorage.removeItem(GUIDE_KEY);}catch{}pause();updateGuide();};
const SAVE_KEY = 'salvation.save.v1';
let save = emptySave(), saveAvailable = true;
try {
  const stored=JSON.parse(localStorage.getItem(SAVE_KEY));
  save=sanitizeSave(stored);
  if(stored?.mainWeapon==null) save.mainWeapon=weaponById(localStorage.getItem('salvation.weapon')).id;
} catch { saveAvailable=false; }
let game = null, screen = 'menu', keys = new Set(), muted = false, audio = null, toastUntil = 0;
const chapterMenu = {
  lung:['肺境','清息缩小震荡范围，守脉延长预警。守完秘境可提前迎战肺魇。'],
  liver:['肝境','沿狭道穿过孢子与藤区。青魇半血后会加快穿刺与环爆。'],
  heart:['心境','疾行病祟从两侧夹击。守脉人和心魇会接连放出脉冲亮环。'],
  spleen:['脾境','沿长弧穿过重甲敌群。等脚下出现落石印记，再横移。'],
  kidney:['肾境','从浅滩横越双渊。涨潮时向侧面躲，退潮时留意往内收的亮环。']
};
let selectedChapter='lung';
try {
  const savedChapter=localStorage.getItem('salvation.chapter');
  if(Object.hasOwn(chapterMenu,savedChapter))selectedChapter=savedChapter;
}catch{}
function selectChapter(id) {
  selectedChapter=id;
  $('chapter-select-button').textContent='章节 · '+chapterMenu[id][0];
  $('chapter-note').textContent=chapterMenu[id][1];
  try{localStorage.setItem('salvation.chapter',id);}catch{}
}
let musicOn=true,musicBeat=-1;
const soundLimiter=new SoundLimiter();let volumes={sfx:.8,music:.65};
try{const stored=JSON.parse(localStorage.getItem('salvation.audio.v1'));for(const key of ['sfx','music'])if(typeof stored?.[key]==='number'&&Number.isFinite(stored[key]))volumes[key]=Math.max(0,Math.min(1,stored[key]));}catch{}
for(const key of ['sfx','music']){const slider=$(key+'-volume');slider.value=Math.round(volumes[key]*100);$(key+'-value').textContent=slider.value+'%';slider.oninput=()=>{volumes[key]=Number(slider.value)/100;$(key+'-value').textContent=slider.value+'%';try{localStorage.setItem('salvation.audio.v1',JSON.stringify(volumes));}catch{}};}

const overlays = ['menu', 'chapters', 'cycle-style', 'upgrade', 'pause', 'hospital', 'about', 'map', 'weapons', 'story', 'daily', 'forge', 'medicine','encounter','encounterResult'];
const timeText = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); saveAvailable = true; } catch { saveAvailable = false; }
  $('save-status').textContent = saveAvailable ? '成长已保存到当前浏览器 · 无需账号' : '本地存储不可用：本次成长仅在当前页面保留';
}
function show(name) {
  screen = name; $('toast').classList.remove('show'); toastUntil=0; for (const id of overlays) $(id).hidden = id !== name;
  $('hud').hidden = !['playing', 'upgrade', 'pause', 'map'].includes(name); keys.clear(); updateGuide();
}
function toast(text) { $('toast').textContent = text; $('toast').classList.add('show'); toastUntil = performance.now() + 2700; }
function unlockAudio() {
  if (!audio) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audio = new AC(); }
  if (audio?.state === 'suspended') audio.resume().catch(() => {});
}
function tone(index = 0, duration = .12, delay = 0, octave = 1, volume = .045, wave = 'triangle', channel = 'sfx') {
  volume*=volumes[channel];if (!audio || muted || volume<=0) return;
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + delay;
  osc.type = wave; osc.frequency.value = ELEMENTS[index % 5].hz * octave;
  gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(volume, t + .007); gain.gain.exponentialRampToValueAtTime(.001, t + duration);
  osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t + duration + .02);
}
function enterBattle(style='plain') { unlockAudio(); musicBeat=-1; const rules=nextDaily; nextDaily=null; game = new Game(rules?emptySave():save,rules?seededRandom(rules.seed):Math.random,{weapon:save.mainWeapon,daily:rules,chapter:selectedChapter,style}); guide=guideDone||rules?null:new Tutorial();guide?.sample(game.player);show('playing'); tone(0); toast('WASD 探索 · M 经络图 · E 交互 · Q / R / F / X 技能'); }
let storySteps=[], storyIndex=0, storyDone=null;
function showStory(kind, result, done) {
  storySteps=storyFor(kind,result,kind==='departure'?(nextDaily?'lung':selectedChapter):(result?.chapter||'lung'),nextDaily?1:save.completedCycles+1); storyIndex=0; storyDone=done;
  show('story'); renderStory();
}
function renderStory() {
  const step=storySteps[storyIndex];
  $('story').dataset.scene=step.scene;
  $('story-title').textContent=step.title; $('story-text').textContent=step.text;
  $('story-progress').textContent=(storyIndex+1)+' / '+storySteps.length;
  $('story-next').textContent=storyIndex===storySteps.length-1?'继续 →':'下一幕 →';
  $('story-next').focus();
}
function finishStory() {
  const done=storyDone; storyDone=null; storySteps=[];
  if(done)done();
}
$('story-next').onclick=()=>{if(++storyIndex>=storySteps.length)finishStory();else renderStory();};
$('story-skip').onclick=finishStory;
let styleOrigin='menu';
function start() {
  nextDaily=null;
  unlockAudio();
  if(!save.completedCycles) { showStory('departure',null,enterBattle); return; }
  styleOrigin=screen;
  show('cycle-style');
  $('cycle-style-choices').firstElementChild.focus();
}
for(const style of CYCLE_STYLES) {
  const button=document.createElement('button');
  const name=document.createElement('strong'), desc=document.createElement('span');
  name.textContent=style.name;
  desc.textContent=style.description;
  button.append(name,desc);
  button.onclick=()=>showStory('departure',null,()=>enterBattle(style.id));
  $('cycle-style-choices').append(button);
}
$('cycle-style-back').onclick=()=>{show(styleOrigin);$(styleOrigin==='hospital'?'retry-button':'start-button').focus();};
function musicTick(){
  if(!game||!musicOn||muted)return;const beat=Math.floor(game.time*2.5);if(beat===musicBeat)return;musicBeat=beat;
  const motif=[0,2,3,2,1,4,3,1],values=elementsFor(save.stats),dominant=ELEMENTS.reduce((best,e,i)=>values[e.id]>values[ELEMENTS[best].id]?i:best,0);
  tone((motif[beat%8]+dominant)%5,.22,0,beat%4===3?2:1,.012,'square','music');
  if(beat%4===0)tone(dominant,.32,0,.5,.025,'triangle','music');
}
let nextDaily=null, dailyPreview=null, dailyRequest=0;
const birthIds=['birth-year','birth-month','birth-day','birth-hour','birth-minute'];
function invalidateDaily(){dailyRequest++;dailyPreview=null;$('daily-start').disabled=true;$('daily-details').textContent='';$('daily-record').textContent='';$('daily-status').textContent='资料已变化，请重新读取。';}
$('personal-toggle').onchange=()=>{$('birth-fields').hidden=!$('personal-toggle').checked;invalidateDaily();};
for(const id of [...birthIds,'birth-calendar','birth-leap','birth-gender'])$(id).oninput=invalidateDaily;
function dailyRecordKey(rules){return 'salvation.daily.v1.'+rules.date+'.'+rules.mode;}
async function calculateDaily(){
  const ticket=++dailyRequest; dailyPreview=null; $('daily-start').disabled=true;$('daily-calculate').disabled=true;$('daily-details').textContent='';$('daily-status').textContent='正在由 BaziCore 计算本日黄历…';
  try{
    const request={date:shanghaiDate()};
    if($('personal-toggle').checked){const nums=birthIds.map(id=>$(id).value===''?null:Number($(id).value));request.profile={year:nums[0],month:nums[1],day:nums[2],hour:nums[3],minute:nums[4],isLunar:$('birth-calendar').value==='lunar',leapMonth:$('birth-leap').checked,gender:Number($('birth-gender').value)};}
    const response=await fetch('/api/fortune',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request)});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'命理内核不可用');
    if(ticket!==dailyRequest||screen!=='daily')return;
    dailyPreview=dailyRules(data);const t=data.today;
    $('daily-status').textContent=t.dateText+' · '+data.source+' · '+(dailyPreview.personal?'个人命局':'统一挑战');
    $('daily-details').textContent=[t.dayPillar+'日 · '+t.dayWuXing+'行 · '+(t.tianShenLuck||'平'),
      '今日强化：'+DAILY_BONUSES[dailyPreview.element], '喜神：'+t.xiPosition+'卦 · '+t.xiPositionDesc,
      dailyPreview.personal?'个人日主：'+data.chart.dayMaster+' · '+data.personalElement+'，额外获得该行强化的 50%':'统一起点：不使用局外成长，保留所选武器。',
      '煞位 '+dailyPreview.dangerName+'：敌人优先从该方向生成；遇到地图边界会选择合法位置。',
      '财位 '+dailyPreview.luckyName+'：该方向最靠前的秘境额外奖励 2 生机。',
      '宜：'+t.yi.slice(0,3).join('、')+'   忌：'+t.ji.slice(0,3).join('、'),
      data.chart?'四柱：'+data.chart.fourPillars:'',data.fortune?.short||''].filter(Boolean).join('\n');
    let record;try{record=JSON.parse(localStorage.getItem(dailyRecordKey(dailyPreview)));}catch{}
    $('daily-record').textContent=record?'本模式今日最佳：击败 '+record.kills+' · '+(record.win?'已破境':'未破境'):'今日尚无记录。可重试，普通结算照常；无重复首通额外奖励。';
    $('daily-start').disabled=false;
  }catch(error){if(ticket===dailyRequest)$('daily-status').textContent=error.message+' 普通模式仍可游玩。';}
  finally{$('daily-calculate').disabled=false;}
}
$('daily-button').onclick=()=>{show('daily');calculateDaily();};
$('daily-calculate').onclick=calculateDaily;
$('daily-back').onclick=()=>{dailyRequest++;dailyPreview=null;for(const id of birthIds)$(id).value='';$('personal-toggle').checked=false;$('birth-leap').checked=false;$('birth-fields').hidden=true;$('daily-details').textContent='';show('menu');};
$('daily-start').onclick=()=>{
  if(!dailyPreview)return;
  if(dailyPreview.date!==shanghaiDate()){calculateDaily();return;}
  nextDaily=dailyPreview;unlockAudio();showStory('departure',null,enterBattle);
};
function loadoutName(main,offhand){
  return offhand ? '主手 '+main.name+' · 副手 '+offhand.name : main.name;
}
function renderHandReport(id,battle){
  const report=$(id);
  report.hidden=!battle?.offhand;
  report.replaceChildren();
  if(report.hidden)return;
  const heading=document.createElement('small');
  heading.textContent='直接命中统计 · 含主手技能，不含持续灼烧';
  report.append(heading);
  for(const [role,weapon,totals] of [
    ['主手',battle.weapon,battle.handTotals.main],
    ['副手',battle.offhand,battle.handTotals.off]
  ]){
    const line=document.createElement('div');
    line.textContent=role+' '+weapon.name+'　'+totals.hits+' 次命中 · '+Math.round(totals.damage)+' 直接伤害';
    report.append(line);
  }
}
const offhandSelect=$('offhand-select');
offhandSelect.add(new Option('空手', ''));
for (const w of WEAPONS) offhandSelect.add(new Option(w.name,w.id));
offhandSelect.onchange=()=>{
  save.offhand=offhandUnlocked(save)?offhandSelect.value||null:null;
  persist();
  selectWeapons();
  tone(1);
};
$('swap-hands').onclick=()=>{
  if(!offhandUnlocked(save)||!save.offhand||save.offhand===save.mainWeapon)return;
  [save.mainWeapon,save.offhand]=[save.offhand,save.mainWeapon];
  persist();
  selectWeapons();
  tone(1);
};
function selectWeapons(){
  $('weapon-cards').replaceChildren();
  for(const w of WEAPONS){
    const button=document.createElement('button');button.className='weapon-card'+(w.id===save.mainWeapon?' selected':'');
    const glyph=document.createElement('span');glyph.className='glyph';glyph.textContent=w.glyph;
    const title=document.createElement('strong');title.textContent=w.name+` · 淬炼 ${save.forge[w.id]}/3`;
    const desc=document.createElement('small');desc.textContent=w.desc;
    button.append(glyph,title,desc);button.onclick=()=>{save.mainWeapon=w.id;persist();selectWeapons();tone(1);};
    button.setAttribute('aria-pressed',String(w.id===save.mainWeapon));
    $('weapon-cards').append(button);
  }
  const preview=new Game(save,()=>.5,{weapon:save.mainWeapon});const pp=preview.player;
  offhandSelect.disabled=!offhandUnlocked(save);
  offhandSelect.value=preview.offhand?.id||'';
  $('swap-hands').hidden=!preview.offhand || preview.offhand.id===save.mainWeapon;
  $('offhand-note').textContent=offhandSelect.disabled?'普通五境各破境一次，永久解锁副手。':(preview.offhand?'副手'+preview.offhand.name+' · 伤害 '+preview.offhandStats.damage.toFixed(1)+' · 范围 '+preview.offhandStats.range+'。':'')+'副手自动攻击，取自身伤害的 70%。技能与附魔随主手，每日挑战只带主手。';
  $('loadout-preview').textContent=`普通开局 · 气血 ${pp.maxHp} / 灵力 ${pp.maxMp} · 主手伤害 ${pp.damage.toFixed(1)} · 防御 ${pp.armor} · 回灵 ${pp.regen.toFixed(1)}/秒 · 冲刺冷却 ${pp.dashMaxCd.toFixed(1)}秒 · 重抽 ${preview.rerolls}次。每日挑战不使用局外成长。`;
  const w=preview.weapon;$('weapon-preview').textContent=w.skills.map((s,i)=>`${SKILL_KEYS[i]} ${s.name} · ${s.cost} 灵力 / ${s.cd} 秒 · ${s.desc}`).join(' / ');
  $('technique-preview').textContent='普通局 3 级招式 · '+TECHNIQUES[w.id].map(t=>t.name).join(' / ');
  $('weapon-select-button').textContent=`兵器谱 · ${loadoutName(w,preview.offhand)}`;show('weapons');
}
$('weapon-select-button').onclick=selectWeapons;$('weapon-confirm').onclick=()=>show('menu');
$('weapon-select-button').textContent=`兵器谱 · ${loadoutName(weaponById(save.mainWeapon),WEAPONS.find(w=>w.id===save.offhand))}`;
let forgeReturn='menu';
function workshop(from='menu'){
 forgeReturn=from;$('forge-balance').textContent='可用生机 '+save.currency+' · 每阶基础武器伤害 +6%，仅对这把武器生效；下一局生效。';$('forge-list').replaceChildren();
 for(const w of WEAPONS){
  const rank=save.forge[w.id],card=document.createElement('article');card.className='forge-card';
  const title=document.createElement('h3');title.textContent=w.name+' · '+rank+'/3';
  const detail=document.createElement('p');detail.textContent='当前伤害 +'+rank*6+'% · '+FORGE_TRAITS[w.id];
  const button=document.createElement('button');button.textContent=rank===3?'已圆满':'淬炼至 '+(rank+1)+' 阶 · '+FORGE_COSTS[rank]+' 生机';button.disabled=rank===3||save.currency<FORGE_COSTS[rank];
  button.onclick=()=>{if(buyForge(save,w.id)){persist();workshop(forgeReturn);tone(1,.16);tone(4,.2,.1);}};
  card.append(title,detail,button);$('forge-list').append(card);
 }
 show('forge');
}
$('forge-menu').onclick=()=>workshop('menu');$('forge-hospital').onclick=()=>workshop('hospital');
$('forge-close').onclick=()=>{if(forgeReturn==='hospital')renderHospital();show(forgeReturn);};
const settledRuns = new WeakSet();
function hospital(result) {
  if(result && settledRuns.has(game))return;
  if(result)settledRuns.add(game);
  if (result) {
    if(result.daily&&!result.abandoned){try{const key=dailyRecordKey(result.daily),old=JSON.parse(localStorage.getItem(key));if(!old||(result.win&&!old.win)||(result.win===old.win&&result.kills>old.kills))localStorage.setItem(key,JSON.stringify({win:result.win,kills:result.kills,time:result.time}));}catch{}}
    recordChapterClear(save,result);
    save.recentCases=[recentCase(result),...save.recentCases].slice(0,5);
    save.runs++; save.wins += Number(result.win); const credited=creditCurrency(save,result.reward); persist();
    $('hospital-title').textContent = result.win ? '这一境，你闯过来了。' : '你看看你。';
    $('run-result').textContent = `${result.abandoned ? '结束修行' : result.win ? game.chapter.title+'已破' : (result.defeatCause||'被病祟击倒，送回医馆')} · ${timeText(result.time)} · 击败 ${result.kills} · 探索 ${result.explored}% · 秘境 ${result.secrets} · 生机到账 +${credited}${credited<result.reward?'（余额封顶）':''}`;
  } else {
    $('hospital-title').textContent = '养五脏，续生机。';
    $('run-result').textContent = `累计修行 ${save.runs} 次 · 破境 ${save.wins} 次 · 强化在下一局生效`;
  }
  renderHandReport('result-hands',result?game:null);
  renderHospital(); show('hospital');
}
function renderHospital() {
 const firstClear=claimFirstClears(save);if(firstClear.reward){persist();toast('首通奖励 · 实际到账生机 +'+firstClear.credited+(firstClear.credited<firstClear.reward?'（余额已达上限，溢出不补发）':''));}
 $('first-clear-status').textContent='首通奖励 · '+Object.entries(FIRST_CLEAR_REWARDS).map(([id,amount])=>{
   const status=save.firstClearRewarded[id]?'已领':hasChapterClear(save,id)?'待肺境破境后补发':amount+' 生机';
   return chapterMenu[id][0]+' '+status;
 }).join(' · ');
  const ready=cycleReady(save);
  $('cycle-status').textContent='第 '+(save.completedCycles+1)+' 轮 · 已完成 '+save.completedCycles+' 次轮回 · 普通开局气血加成 +'+(save.completedCycles*CYCLE_HP)+(offhandUnlocked(save)?' · 兵器谱副手已解锁':'');
  $('cycle-offer').hidden=!ready;
  if(ready) $('cycle-start').textContent='开启第 '+(save.completedCycles+2)+' 轮 · 初始气血 +'+CYCLE_HP;
  const next=nextChapter(save); $('next-chapter').hidden=!next; $('next-chapter').textContent=next?'前往'+chapterMenu[next][0]:'';
  $('chapter-progress').textContent=Object.keys(chapterMenu).map(id=>chapterMenu[id][0].slice(0,2)+'：'+(save.chapterClears[id]?'已破境':'尚未破境')).join(' · ');
  $('case-history').hidden=!save.recentCases.length;
  $('case-list').replaceChildren(...save.recentCases.map(entry=>{
    const row=document.createElement('li');
    const outcome=entry.win?'破境':entry.abandoned?'主动离境':entry.defeatCause||'被病祟击倒';
    const mode=entry.daily?'每日挑战':'第 '+entry.cycle+' 轮';
    row.textContent=mode+(entry.cycle>1&&!entry.daily?' · '+cycleStyle(entry.style).name:'')+' · '+chapterMenu[entry.chapter][0].slice(0,2)+' · '+timeText(entry.time)+' · '+outcome;
    const weapon=WEAPONS.find(w=>w.id===entry.mainWeapon);
    const offhand=WEAPONS.find(w=>w.id===entry.offhand);
    const technique=weapon&&TECHNIQUES[weapon.id]?.find(t=>t.id===entry.technique);
    const parts=[];
    if(weapon)parts.push(loadoutName(weapon,offhand));
    if(technique)parts.push(technique.name);
    if(entry.kills!==null)parts.push('斩祟 '+entry.kills);
    if(entry.secrets!==null)parts.push('秘境 '+entry.secrets);
    if(parts.length){
      const detail=document.createElement('small');
      detail.className='case-detail';
      detail.textContent=parts.join(' · ');
      row.append(detail);
    }
    return row;
  }));
  $('currency').textContent = save.currency;
  $('stat-rows').replaceChildren();
  for (const stat of STATS) {
    const row = document.createElement('div'); row.className = 'stat-row';
    const text = document.createElement('div'), title = document.createElement('strong'), desc = document.createElement('small');
    title.textContent = stat.name; desc.textContent = stat.desc; text.append(title, desc);
    const count = document.createElement('b'); count.textContent = save.stats[stat.id];
    const button = document.createElement('button'); button.textContent = '+'; button.setAttribute('aria-label', `强化${stat.name}`);
    button.disabled = save.currency < 1 || save.stats[stat.id] >= 100;
    button.onclick = () => { if (buyStat(save, stat.id)) { persist(); renderHospital(); tone(STATS.indexOf(stat)); } };
    row.append(text, count, button); $('stat-rows').append(row);
  }
  $('elements').replaceChildren(); const values = elementsFor(save.stats);
  for (const e of ELEMENTS) { const tag = document.createElement('span'); tag.style.color = e.color; tag.textContent = `${e.name} ${values[e.id].toFixed(1)}`; $('elements').append(tag); }
  drawGrowth();
  $('save-status').textContent = saveAvailable ? '成长保存在当前浏览器 · 每个五行值由相邻两维投入的平均值决定' : '本地存储不可用：本次成长仅在当前页面保留';
  $('talent-list').replaceChildren();
  for(const talent of TALENTS.filter(t=>!t.requires).flatMap(root=>[root,...TALENTS.filter(t=>t.requires===root.id)])){
    const button=document.createElement('button');button.className='talent-card';
    const title=document.createElement('strong');title.textContent=talent.name;
    const desc=document.createElement('small');desc.textContent=talent.desc+(talent.requires?' · 前置：'+TALENTS.find(t=>t.id===talent.requires).name:' · 基础领悟');
    const price=document.createElement('span');price.textContent=save.talents[talent.id]?'已领悟':`${talent.cost} 生机`;
    button.append(title,desc,price);button.disabled=save.talents[talent.id]||save.currency<talent.cost||Boolean(talent.requires&&!save.talents[talent.requires]);
    button.onclick=()=>{if(buyTalent(save,talent.id)){persist();renderHospital();tone(3,.3);}};$('talent-list').append(button);
  }
}
function drawGrowth(){
  const c=$('growth-chart').getContext('2d'),cx=140,cy=122,r=77;c.clearRect(0,0,280,244);
  const order=['earth','fire','wood','water','metal'],edges=['strength','agility','spirit','intellect','endurance'],values=elementsFor(save.stats);
  const at=(i,radius)=>({x:cx+Math.cos(-Math.PI/2+i*Math.PI*2/5)*radius,y:cy+Math.sin(-Math.PI/2+i*Math.PI*2/5)*radius});
  // A restrained body silhouette behind the five-element growth diagram.
  c.strokeStyle='#6e93832d';c.lineWidth=9;c.beginPath();c.arc(cx,cy-39,10,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(cx,cy-25);c.lineTo(cx,cy+24);c.moveTo(cx-24,cy-9);c.lineTo(cx,cy-20);c.lineTo(cx+24,cy-9);c.moveTo(cx-16,cy+48);c.lineTo(cx,cy+24);c.lineTo(cx+16,cy+48);c.stroke();
  for(const scale of [.4,.7,1]){c.beginPath();for(let i=0;i<5;i++){const p=at(i,r*scale);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}c.closePath();c.strokeStyle='#71887355';c.lineWidth=1;c.stroke();}
  c.beginPath();order.forEach((id,i)=>{const p=at(i,35+Math.min(42,values[id]*6));i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);});c.closePath();c.fillStyle='#aac88522';c.fill();c.strokeStyle='#b8c88b';c.stroke();
  c.textAlign='center';c.font='12px "Microsoft YaHei"';
  order.forEach((id,i)=>{const e=ELEMENTS.find(e=>e.id===id),p=at(i,r+14);c.fillStyle=e.color;c.fillText(`${e.name} ${values[id].toFixed(1)}`,p.x,p.y+4);});
  edges.forEach((id,i)=>{const p=at(i+.5,112),stat=STATS.find(s=>s.id===id);c.fillStyle='#adbaa0';c.font='10px "Microsoft YaHei"';c.fillText(`${stat.name} ${save.stats[id]}`,p.x,p.y+4);});
}
function upgrades() {
  const lastMedicine=game.medicineHistory.at(-1);$('upgrade-source').textContent=lastMedicine?'最近药箱：'+MEDICINES.find(m=>m.id===lastMedicine.id).name+' · '+(lastMedicine.lethal?'已消耗复活':lastMedicine.loss?'已扣除气血':'无副作用')+' · 额外强化 '+lastMedicine.bonus+' 次':'';
  $('upgrade-hint').textContent=game.choices.some(c=>c.technique)
    ? game.weapon.name+' · 本局只能习得一种主手招式，也可先选常规强化。'
    : '选择本次修行的成长方向';
  $('upgrade-cards').replaceChildren();
  for (const choice of game.choices) {
    const card = document.createElement('button'); card.className = 'card';
    const glyph = document.createElement('span'); glyph.className = 'glyph'; glyph.textContent = choice.glyph;
    const title = document.createElement('strong'); title.textContent = choice.title;
    const desc = document.createElement('p'); desc.textContent = choice.desc;
    const foot = document.createElement('small'); foot.textContent = choice.technique?'主手招式 · 本局择一':'常规强化';
    card.append(glyph, title, desc, foot); card.onclick = () => { if (game.choose(choice.id)) { show(game.phase === 'upgrade' ? 'upgrade' : 'playing'); if (game.phase === 'upgrade') upgrades();consumeEvents(); } };
    $('upgrade-cards').append(card);
  }
  $('reroll-button').textContent=`换一组 · 剩余 ${game.rerolls} 次`;$('reroll-button').disabled=game.rerolls<=0;
  show('upgrade');
}
$('reroll-button').onclick=()=>{if(game?.reroll()){upgrades();consumeEvents();}};
function encounterChoices(){
 const point=game.activeEncounter, event=point.event;
 const icon=$('encounter-icon'),context=icon.getContext('2d');
 context.clearRect(0,0,icon.width,icon.height);
 icon.hidden=!drawEncounterIcon(context,event.visualKey,0,0,2);
 $('encounter-title').textContent=event.title;
 $('encounter-description').textContent=event.description;
 const cards=$('encounter-cards'), exit=$('encounter-leave');
 cards.replaceChildren();
 exit.hidden=true;
 for(const choice of event.choices){
   const pick=()=>{if(game.chooseEncounter(choice.id))consumeEvents();};
   if(choice.id==='leave' && !choice.costMp && choice.outcomes.every(o=>o.effects.length===0)){
     exit.textContent=choice.label+' · 结束此处';
     exit.hidden=false;
     exit.onclick=pick;
     continue;
   }
   const button=document.createElement('button');
   button.className='card';
   button.disabled=Boolean(choice.costMp && game.player.mp<choice.costMp);
   const title=document.createElement('strong'),desc=document.createElement('p');
   title.textContent=choice.label;
   desc.textContent=choice.summary+(button.disabled?' · 灵力不足':'');
   button.append(title,desc);
   for(const outcome of choice.outcomes){
     const actual=document.createElement('small');
     actual.textContent=(choice.outcomes.length>1?outcome.weight+'% · ':'实际 · ')+describeChanges(previewOutcome(game.player,outcome));
     button.append(actual);
   }
   button.onclick=pick;
   cards.append(button);
 }
 $('encounter-defer').hidden=point.kind!=='encounter';
 show('encounter');
}
$('encounter-defer').onclick=()=>{
 if(!game.deferEncounter())return;
 show('playing');
 toast('已记入经络图 · M 查看待回访地标');
};
$('encounter-continue').onclick=()=>{if(game.closeEncounter()){show('playing');consumeEvents();}};
function medicineChoices(){
 $('medicine-cards').replaceChildren();
 $('medicine-health').textContent='当前气血 '+Math.ceil(game.player.hp)+' / '+game.player.maxHp+' · 剩余复活 '+game.player.revives+' 次 · 选择期间战斗暂停';
 for(const option of MEDICINES){
  const button=document.createElement('button');button.className='card';
  const title=document.createElement('strong');title.textContent=option.name;
  const desc=document.createElement('p');desc.textContent=option.desc;
  button.append(title,desc);button.onclick=()=>{if(game.chooseMedicine(option.id)){show(game.phase==='upgrade'?'upgrade':'playing');consumeEvents();}};$('medicine-cards').append(button);
 }
 show('medicine');
}
function pause() {
  if(screen==='pause'){game.phase='playing';show('playing');return;}
  if(screen!=='playing')return;
  game.phase='paused';
  renderHandReport('pause-hands',game);
  const technique=game.technique;
  $('current-technique').hidden=!technique;
  $('current-technique').textContent=technique?game.weapon.name+' · '+technique.name+'　'+technique.desc:'';
  const counts=new Map();
  for(const pick of game.buildHistory)counts.set(pick.title,(counts.get(pick.title)||0)+1);
  $('build-summary').textContent=counts.size?[...counts].map(([name,count])=>name+' ×'+count).join(' · '):'本局尚未选择强化';
  show('pause');
}
function updateMapTargets() {
  const select=$('map-target');
  select.replaceChildren(new Option('自动指引',''));
  for(const point of game.landmarks.filter(point=>trackable(game,point))) {
    const dx=point.x-game.player.x,dy=point.y-game.player.y;
    const direction=['东','东南','南','西南','西','西北','北','东北'][(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
    const name=point.completed?'提前迎战 · '+point.name:mapName(game,point);
    select.add(new Option(name+' · '+direction+' '+Math.round(Math.hypot(dx,dy)/10)+'丈',point.id));
  }
  select.value=currentRoute(game)?.point.id||'';
}
$('map-target').onchange=()=>{
  if(screen!=='map') return;
  trackPoint(game,$('map-target').value);
  drawMap($('atlas'),game,true);
};
function toggleMap() {
  if (screen === 'playing') { guide?.action('map');game.phase = 'paused'; show('map'); updateMapTargets(); drawMap($('atlas'), game, true); $('map-explored').textContent = `已探索 ${Math.round(game.discovered.size / game.chapter.FLOOR.length * 100)}% · 查看地图时战斗暂停`; }
  else if (screen === 'map') { game.phase = 'playing'; show('playing'); }
}
$('map-button').onclick = toggleMap; $('map-close').onclick = toggleMap;
$('interact-button').onclick = () => { game?.interact(); consumeEvents(); };
$('fullscreen-button').onclick = async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.querySelector('.game-frame').requestFullscreen(); }
  catch { toast('此面板不支持全屏，可在独立浏览器打开游戏'); }
};
function openChapterMenu(){
  const cards=$('chapter-cards');
  cards.replaceChildren();
  for(const [id,[name,desc]] of Object.entries(chapterMenu)){
    const card=document.createElement('button');
    card.className='chapter-card';
    card.setAttribute('aria-pressed',String(id===selectedChapter));
    const label=document.createElement('strong');
    label.textContent=name;
    const details=document.createElement('span');
    details.textContent=desc;
    const status=document.createElement('small');
    const best=save.chapterBest[id];
    status.textContent=save.chapterClears[id]?'本轮已破境':'本轮待破境';
    if(best){
      status.textContent+=' · 最快 '+timeText(best/1000)+'.'+String(best%1000).padStart(3,'0');
    }
    card.append(label,details,status);
    card.onclick=()=>{selectChapter(id);closeChapterMenu();};
    cards.append(card);
  }
  show('chapters');
  cards.querySelector('[aria-pressed="true"]')?.focus();
}
function closeChapterMenu(){
  show('menu');
  $('chapter-select-button').focus();
}
$('chapter-select-button').onclick=openChapterMenu;
$('chapter-back').onclick=closeChapterMenu;
selectChapter(selectedChapter);
$('cycle-start').onclick=()=>{
  if(screen!=='hospital'||!advanceCycle(save)) return;
  persist();
  selectChapter('lung');
  show('menu');
  toast('第 '+(save.completedCycles+1)+' 轮 · 从肺境启程'+(saveAvailable?'':' · 本次进度仅在当前页面保留'));
  $('start-button').focus();
};
$('next-chapter').onclick=()=>{const next=nextChapter(save);if(next){selectChapter(next);show('menu');}};
$('start-button').onclick = start; $('retry-button').onclick = ()=>{if(game?.daily){if(game.daily.date!==shanghaiDate()){show('daily');calculateDaily();return;}nextDaily={...game.daily};unlockAudio();showStory('departure',null,enterBattle);}else start();};
$('hospital-button').onclick = () => { unlockAudio(); hospital(); };
$('back-button').onclick = () => { game = null; show('menu'); };
$('about-button').onclick = () => show('about'); $('about-close').onclick = () => show('menu');
$('pause-button').onclick = pause; $('resume-button').onclick = pause;
$('abandon-button').onclick = () => { game.finish(false, true); consumeEvents(); };
function cast(slot){unlockAudio();if(!game?.skill(slot))toast('灵力不足，或该技能正在冷却');else guide?.action('skill');consumeEvents();}
$('skill-button').onclick = () => cast(0);
for(let i=1;i<4;i++)$(`skill-${i}`).onclick=()=>cast(i);
function useItem(id){if(game?.useItem(id))consumeEvents();else toast('道具不足，或正在使用其他道具');}
$('betel-button').onclick=()=>useItem('betel');$('smoke-button').onclick=()=>useItem('smoke');
$('auto-button').onclick = () => { game.autoSkill = game.autoSkill===false?true:game.autoSkill===true?'all':false; $('auto-button').setAttribute('aria-pressed',String(Boolean(game.autoSkill)));
  $('auto-button').textContent = game.autoSkill==='all'?'自动：四技能':game.autoSkill?'自动：仅 Q':'自动：关闭'; };
$('sound-button').onclick = () => { unlockAudio(); muted = !muted; $('sound-button').textContent = `声音：${muted ? '关' : '开'}`; };
$('music-button').onclick=()=>{unlockAudio();musicOn=!musicOn;$('music-button').textContent=`乐曲：${musicOn?'开':'关'}`;};
window.addEventListener('keydown', event => {
  if(event.target instanceof HTMLElement&&event.target.matches('input,select,textarea'))return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  if (event.repeat) return;
  keys.add(event.code); unlockAudio();
  if (event.code === 'Escape') { if(screen==='chapters'){closeChapterMenu();return;} if (screen === 'cycle-style') { $('cycle-style-back').click(); return; } if (screen === 'map') toggleMap(); else pause(); }
  if (event.code === 'KeyM') toggleMap();
  if (screen === 'playing' && event.code === 'KeyE') { game.interact(); consumeEvents(); }
  if(screen==='playing'&&event.code==='KeyZ')useItem('betel');
  if(screen==='playing'&&event.code==='KeyC')useItem('smoke');
  if (screen === 'playing' && event.code === 'Space' && game.dash()) guide?.action('dash');
  const slot=['KeyQ','KeyR','KeyF','KeyX'].indexOf(event.code);
  if (screen === 'playing' && slot>=0) cast(slot);
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', () => { keys.clear(); if (screen === 'playing') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'playing') pause(); });
function consumeEvents() {
  if (!game) return;
  for (const event of game.events.splice(0)) {
    const cue=soundCue(event,game.chapter.id);if(cue.length&&soundLimiter.allowEvent(event,performance.now()/1000))for(const note of cue)tone(...note);
    if(event.type==='encounter'&&game.phase==='encounter')encounterChoices();
    if(event.type==='encounterResult'){const r=game.encounterResult;$('encounter-result-title').textContent=r.title+' · '+r.label;$('encounter-result-story').classList.toggle('pulse-draw',r.eventId==='pulse_machine'&&r.choiceId==='spin');$('encounter-result-story').textContent=r.text;$('encounter-result-changes').textContent=describeChanges(r.changes);show('encounterResult');tone(2,.16);}
    if(event.type==='medicine'&&game.phase==='medicine')medicineChoices();
    if(event.type==='medicineResult'){const result=event.lethal?(event.revived?'副作用触发，已消耗复活机会':'副作用致命'):event.loss?'副作用扣血，已保留至少1点气血':'没有副作用';toast(result+(game.player.hp>0?' · 额外强化 '+event.bonus+' 次':''));tone(event.lethal?0:2,.2,0,event.lethal?.5:1);}
    if(event.type==='reroll'){tone(1,.1);tone(2,.15,.07);}
    if (event.type === 'upgrade' && game.phase === 'upgrade') { upgrades(); tone(2, .15); tone(4, .18, .1); }
    if (event.type === 'skill') { const ids=event.slot===3&&game.player.elements.length?game.player.elements:[event.element||'earth'];ids.forEach((id,i)=>tone(Math.max(0,ELEMENTS.findIndex(e=>e.id===id)),.24,i*.06,1,.035)); }
    if (event.type === 'hurt') tone(0, .14, 0, .5, .04);
    if (event.type === 'dash') tone(4, .1, 0, 2, .02);
    if (event.type === 'enchant') { toast(`${event.element.name}行入器 · ${ELEMENT_EFFECTS[event.element.id]}`); tone(ELEMENTS.indexOf(event.element), .3); }
    if(event.type==='resonance')event.resonances[0].pair.forEach((id,i)=>tone(ELEMENTS.findIndex(e=>e.id===id),.25,i*.06,2,.02));
    if(event.type==='bossPhase')toast('青魇 · 木狱阶段，出招加快');
    if (event.type === 'boss') {
      const hints={lung:'离开震荡圈',liver:'枝蔓锁定后向侧面走',heart:'留意由内向外的三拍亮环',spleen:'落石留下印记后再移步',kidney:'涨潮横移，退潮留意内圈'};
      toast(event.kind==='boss'?'关底现身 · '+game.chapter.bossName+' · '+hints[game.chapter.id]:'病祟聚形 · 清除小首领可获得附魔');
    }
    if (event.type === 'spring') { toast(`${event.name} · ${event.recovery}`); tone(4,.3); }
    if(event.type==='trialReinforce'){toast(event.name+' · 第二波病祟逼近');tone(0,.18);tone(3,.12,.17);}
    if (event.type === 'trial') toast(event.waveHint?event.waveHint+' · 阵内击败试炼病祟可加快驻守':event.hasPulses?'守脉秘境开启 · 留在阵内，踩亮脉点可加快驻守':`${event.name}开启 · 在阵内驻守，离阵进度缓慢回退`);
    if(event.type==='trialPulse'){tone([0,2,4][event.count-1],.16);toast(`脉点 ${event.count}/3 · 驻守 +${Number(event.bonus.toFixed(1))} 秒`);}
    if (event.type === 'trialComplete') toast(`${event.name}完成 · ${event.extra?'守脉双强化':'获得强化'} · ${event.recovery} · 结算生机 +${event.reward}${event.ward&&!game.spawnedMilestones.has(game.chapter.TIMING.boss)?' · '+event.ward:''}`);
    if (event.type === 'revive') {toast('命悬一线 · 本局复活已触发，3 秒内免受伤害');tone(0,.4);}
    if(event.type==='item')toast((event.id==='betel'?'槟榔':'香烟')+' · '+event.recovery+' · '+(event.id==='betel'?'25 秒内防御 -4':'25 秒内伤害 -15%'));
    if (event.type === 'end') { const melody = resultMelody(save.stats, event.result.win); melody.forEach((n, i) => tone(n, .3, i * .16, event.result.win ? 1 : .5)); hospital(event.result);if(event.result.win){game.victoryElapsed=0;show('victory');}else if(game.player.hp<=0&&!event.result.abandoned){game.deathElapsed=0;pendingDefeat=event.result;show('defeat');}else showStory('return',event.result,()=>show('hospital')); }
  }
}
let nextOrbitReadout=0;
function hud() {
  if(!game)return;
  const now=performance.now();
  if(now>=nextOrbitReadout){
    nextOrbitReadout=now+160;
    const mark=firstThreateningMark(game);
    const hint=mark?'脚下 · '+markName(mark)+' · '+Math.max(0,mark.life-MARK_AFTERGLOW).toFixed(1)+' 秒':orbitHint(game);
    const label=$('orbit-hint');
    label.hidden=!hint;
    label.textContent=hint;
  }
  const p = game.player; drawTaiji($('taiji-state'),p);
  $('hp-fill').style.transform = `scaleX(${p.hp / p.maxHp})`; $('hp-text').textContent = `${Math.min(p.maxHp,Math.ceil(p.hp))} / ${p.maxHp}${p.shield>0?' +盾'+Math.ceil(p.shield):''}`;
  $('mp-fill').style.transform = `scaleX(${p.mp / p.maxMp})`; $('mp-text').textContent = `${Math.floor(p.mp)} / ${p.maxMp}`;
  $('timer').textContent = timeText(game.time); $('kill-count').textContent = `斩祟 ${game.kills}`;
  $('xp-fill').style.width = `${Math.min(100, game.xp / game.nextXp * 100)}%`; $('level-label').textContent = `境界 ${game.level} · 经验 ${game.xp} / ${game.nextXp}`;
  const elementNames=p.elements.map(id=>ELEMENTS.find(e=>e.id===id).name).join('·'),resonances=resonanceFor(p.elements);
  $('chapter-title').textContent=(game.meta.completedCycles?'第 '+(game.meta.completedCycles+1)+' 轮 · ':'')+game.chapter.title;$('map-title').textContent=game.chapter.title+' · 经络图';$('atlas').setAttribute('aria-label',game.chapter.title+'完整地图');
  $('weapon-name').textContent=loadoutName(game.weapon,game.offhand);$('weapon-glyph').textContent=game.weapon.glyph;
  $('weapon-info').textContent = `${game.meta.completedCycles?game.style.name+' · ':''}${elementNames ? elementNames+'附魔' : '未附魔'} · 闪避${p.dashCd > 0 ? ' ' + p.dashCd.toFixed(1) + 's' : '就绪'}${p.revives?' · 复活可用':''}`;
  $('resonance-label').textContent=resonances.length?resonances.map(r=>r.name).join(' / '):p.elements.length?'寻找相生附魔，唤起共鸣':'小首领掉落五行附魔 · 最多保留三行';
  $('resonance-label').title=resonances.map(r=>r.desc).join('；');
  game.weapon.skills.forEach((s,i)=>{
    const button=$(i===0?'skill-button':`skill-${i}`),cd=game.skillCooldown(i),effective=game.skillDefinition(i);
    const state=cd>0?'cooldown':p.mp<s.cost?'mana':'ready';
    const status=state==='cooldown'?cd.toFixed(1)+'s':state==='mana'?'缺灵力 '+Math.ceil(s.cost-p.mp):s.cost+' 灵力';
    button.textContent=SKILL_KEYS[i]+' '+s.name+' · '+status+' ['+p.skillRanks[i]+'/3]';
    button.dataset.skillState=state;
    button.style.setProperty('--cooldown-left',Math.max(0,Math.min(1,cd/effective.cooldown)));
    button.title=s.desc+' · 精修 '+p.skillRanks[i]+'/3 · 当前冷却 '+effective.cooldown.toFixed(1)+'秒 · 威力 '+effective.power.toFixed(1)+(s.kind==='haste'||s.kind==='bind'?' · 持续 '+effective.duration+'秒':'');
    button.setAttribute('aria-label',SKILL_KEYS[i]+' '+s.name+'，'+(state==='ready'?'可以施放，消耗'+s.cost+'灵力':state==='mana'?'灵力不足，还缺'+Math.ceil(s.cost-p.mp):'冷却剩余'+cd.toFixed(1)+'秒'));
    button.disabled=state!=='ready'||game.phase!=='playing';
  });
  $('auto-button').textContent = game.autoSkill==='all'?'自动：四技能':game.autoSkill?'自动：仅 Q':'自动：关闭';
  const elite = game.enemies.find(e => e.kind === 'elite' && e.age > 35);
  const drum = game.landmarks.find(l=>l.event?.id==='pulse_machine' && !l.completed);
  const preview = drum && game.time>=70 && game.time<145;
  const poolHint = preview ? '肺门奖池 · '+drum.event.benefit+' · '+(game.time<90?'1:30 开盘':'已开盘')+' · '+drum.event.choices[0].costMp+' 灵力 · M 定位' : '';
  $('wave-label').textContent = elite ? '病祟蔓延 · 刷怪加速，经验减少' : game.earlyChallengeAt || game.time >= game.chapter.TIMING.boss ? `击败${game.chapter.bossName} · ${timeText(game.chapter.TIMING.end)} 前破境` : preview ? poolHint : game.canChallengeEarly() ? (game.secretsCompleted?'回到已完成秘境，可提前迎战肺魇':'完成一处秘境，可提前迎战肺魇') : `关底现身 ${timeText(game.chapter.TIMING.boss)} · 探索经络，寻访秘境`;
  $('region-label').textContent = game.chapter.regionName(p)+(game.daily?' · 今日'+game.daily.dangerName+'煞':'');
  $('exploration-label').textContent = `探索 ${Math.round(game.discovered.size / game.chapter.FLOOR.length * 100)}%`;
  const point = game.nearbyLandmark();
  $('interact-button').hidden = !point;
  if(point) $('interact-button').textContent = point.completed ? 'E · 提前迎战肺魇' : point.active ? `驻守 ${point.progress.toFixed(1)} / ${point.duration||18} 秒` : `E · ${point.kind === 'spring' ? '饮用' : point.kind==='encounter'?'查看':'开启'}${point.name}`;
  if(point?.pulseSpots&&!point.completed){
    $('interact-button').textContent=point.active
      ? `驻守 ${point.progress.toFixed(1)} / ${point.duration||18} 秒 · 脉点 ${point.pulsesLit}/3`
      : 'E · 开启守脉秘境 · 踩亮脉点加速';
  }
  if(point?.wave&&!point.completed){
    $('interact-button').textContent+=point.active?(point.reinforced?' · 第二波已出现':' · 过半将来敌'):' · '+point.wave.hint;
  }
  if(point?.ward&&!point.completed&&!point.active&&!game.spawnedMilestones.has(game.chapter.TIMING.boss)){
    $('interact-button').textContent+=' · '+point.ward.hint;
  }
  const spring=point?.kind==='spring'?game.springRecovery():null;
  if(spring) $('interact-button').textContent=spring.label?'E · 饮用'+point.name+' · '+spring.label:point.name+' · 气血灵力已满，可留待回程';
  $('interact-button').disabled = !!point?.active || (spring!==null && !spring.label);
  drawMap($('minimap'),game);
  $('betel-button').textContent=`Z 槟榔 ×${p.betel}`;$('smoke-button').textContent=`C 香烟 ×${p.smoke}`;
  $('betel-button').disabled=p.betel<=0||p.itemCd>0;$('smoke-button').disabled=p.smoke<=0||p.itemCd>0;
  $('condition-label').textContent=p.betelTime>0&&p.smokeTime>0?'两物同用：每秒 -2 气血 / +4 灵力（最低 1 气血）':p.betelTime>0?`防御 -4 · ${Math.ceil(p.betelTime)} 秒`:p.smokeTime>0?`伤害 -15% · ${Math.ceil(p.smokeTime)} 秒`:'';
}
let pendingDefeat=null;
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - lastTime) / 1000); lastTime = now;
  if(screen==='victory' && !document.hidden){
    game.victoryElapsed+=dt;
    if(game.victoryElapsed>=.6)showStory('return',game.lastResult,()=>show('hospital'));
  }
  if(screen==='defeat'&&pendingDefeat){game.deathElapsed+=dt;if(game.deathElapsed>=.85){const result=pendingDefeat;pendingDefeat=null;showStory('return',result,()=>show('hospital'));}}
  if (game && screen === 'playing') {
    game.update(dt, { up: keys.has('KeyW') || keys.has('ArrowUp'), down: keys.has('KeyS') || keys.has('ArrowDown'), left: keys.has('KeyA') || keys.has('ArrowLeft'), right: keys.has('KeyD') || keys.has('ArrowRight') });
    guide?.sample(game.player);updateGuide();
    consumeEvents();
    if(screen==='playing')musicTick();
  }
  render(game, screen, now / 1000, dt, ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(key=>keys.has(key))); if (['playing', 'upgrade', 'pause', 'map'].includes(screen)) hud();
  if (now > toastUntil) $('toast').classList.remove('show');
  requestAnimationFrame(frame);
}
show('menu'); requestAnimationFrame(frame);
