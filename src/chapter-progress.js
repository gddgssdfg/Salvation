import {WEAPONS} from './weapons.js';
import {TECHNIQUES} from './weapon-techniques.js';
import {cycleStyle} from './cycle-styles.js';
import {creditCurrency} from './currency.js';
export const CHAPTER_ORDER = ['lung','liver','heart','spleen','kidney'];
export const CYCLE_HP = 15;
export const FIRST_CLEAR_REWARDS={lung:3,liver:5,heart:6,spleen:7,kidney:9};
export const hasChapterClear=(save,id)=>save.completedCycles>0 || save.chapterClears[id]===true;
export function recentCase(result) {
  if (!result || !CHAPTER_ORDER.includes(result.chapter) || typeof result.win !== 'boolean') return null;
  if (!Number.isFinite(result.time) || result.time < 0) return null;
  const main=WEAPONS.find(w=>w.id===result.mainWeapon);
  const off=WEAPONS.find(w=>w.id===result.offhand);
  const technique=main&&TECHNIQUES[main.id]?.find(t=>t.id===result.technique);
  const count=(n,max)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):null;
  return {
    mainWeapon:main?.id??null,offhand:main&&off?off.id:null,technique:technique?.id??null,
    kills:count(result.kills,100000),secrets:count(result.secrets,99),
    chapter:result.chapter,style:cycleStyle(result.style).id,cycle:Number.isSafeInteger(result.cycle)&&result.cycle>0?result.cycle:1,
    win:result.win,abandoned:result.abandoned===true,daily:!!result.daily,
    time:Math.min(86400,Math.floor(result.time)),
    defeatCause:!result.win && !result.abandoned && typeof result.defeatCause==='string'?result.defeatCause.slice(0,64):''
  };
}
export function offhandUnlocked(save) {
  return save.completedCycles>0 || CHAPTER_ORDER.every(id=>save.chapterClears[id]);
}
export function cycleReady(save) {
  return save.completedCycles < 1e6 && CHAPTER_ORDER.every(id=>save.chapterClears[id]);
}
export function advanceCycle(save) {
  if (!cycleReady(save)) return false;
  save.completedCycles++;
  save.chapterClears = Object.fromEntries(CHAPTER_ORDER.map(id=>[id,false]));
  return true;
}
export function cleanBestTimes(value){
  return Object.fromEntries(CHAPTER_ORDER.flatMap(id=>{
    const ms=value?.[id];
    return Number.isSafeInteger(ms)&&ms>0&&ms<=86400000 ? [[id,ms]] : [];
  }));
}

export function recordChapterClear(save,result){
 if(!result?.win||result.abandoned||result.daily||!CHAPTER_ORDER.includes(result.chapter)||(result.cycle??1)!==save.completedCycles+1)return false;
 const id=result.chapter;
 const first=!save.chapterClears[id];
 save.chapterClears[id]=true;
 const ms=Math.round(result.time*1000);
 if(Number.isSafeInteger(ms)&&ms>0&&ms<=86400000){
   if(!save.chapterBest)save.chapterBest={};
   if(ms<(save.chapterBest[id]??Infinity))save.chapterBest[id]=ms;
 }
 return first;
}

export function claimFirstClears(save){
 let reward=0;const chapters=[];
 if(!hasChapterClear(save,'lung'))return {reward,chapters,credited:0};
 for(const [id,amount] of Object.entries(FIRST_CLEAR_REWARDS))if(hasChapterClear(save,id)&&!save.firstClearRewarded[id]){save.firstClearRewarded[id]=true;reward+=amount;chapters.push(id);}
 return {reward,chapters,credited:creditCurrency(save,reward)};
}

// Free chapter selection remains available; this is the hospital's progression shortcut.
export function nextChapter(save){
 if(!save.chapterClears.lung)return null;
 if(!save.chapterClears.liver)return 'liver';
 if(!save.chapterClears.heart)return 'heart';
 if(!save.chapterClears.spleen)return 'spleen';
 if(!save.chapterClears.kidney)return 'kidney';
 return null;
}
