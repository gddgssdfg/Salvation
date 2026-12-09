import {bossCue} from './boss-cues.js';
const elementNotes=['earth','metal','wood','fire','water'];
// Pentatonic cue definitions; tuple: note, duration, delay, octave, gain, waveform.
const impacts={sword:[1,.07,0,2,.018,'triangle'],blade:[0,.12,0,.5,.025,'sawtooth'],spear:[1,.06,0,1,.022,'square'],bow:[4,.05,0,2,.016,'sine'],whisk:[2,.16,0,1,.022,'sine'],dual:[3,.05,0,2,.016,'triangle']};
export function soundCue(event,chapter){
 if(chapter && (event.type==='boss'||event.type==='enemyWarning')){
   const cue=bossCue(chapter,event);
   if(cue.length) return cue;
 }
 if(event.type==='enemyWarning'&&event.kind==='cough')return [[1,.12,0,.5,.03,'triangle'],[1,.08,.18,.5,.022,'square']];
 if(event.type==='enemyWarning')return [[event.kind==='vine'?2:event.kind==='spore'?4:0,.18,0,.5,.025,'triangle']];
 if(event.type==='bossPhase')return [[0,.18,0,.5,.03,'triangle'],[3,.24,.12,.5,.03,'triangle']];
 if(event.type==='hit'){
   const impact=[...(impacts[event.weapon]||impacts.sword)];
   const element=elementNotes.indexOf(event.element);
   if(element>=0) impact[0]=element;
   return event.critical?[impact,[4,.09,.025,2,.018,'sine']]:[impact];
 }
 if(event.type==='pickup')return [[event.kind==='xp'?2:4,.055,0,2,.012,'sine']];
 if(event.type==='boss')return [[0,.25,0,.5,.03,'triangle'],[1,.25,.18,.5,.03,'triangle'],[0,.4,.4,.5,.035,'triangle']];
 if(event.type==='trialComplete')return [[0,.15,0,1,.025,'sine'],[2,.15,.1,1,.025,'sine'],[4,.25,.2,1,.025,'sine']];
 if(event.type==='item')return [[2,.12,0,1,.025,'sine'],[4,.18,.08,1,.025,'sine']];
 return [];
}
export class SoundLimiter {
 constructor(){this.last=new Map();}
 allowEvent(event,time){
   const key=event.type==='enemyWarning' && event.caster==='boss'?'bossWarning':
     event.type==='boss' && event.kind==='boss'?'bossArrival':event.type;
   return this.allow(key,time);
 }
 allow(type,time){const gap=type==='hit'?.09:type==='pickup'?.12:.3;const previous=this.last.get(type);if(previous!==undefined&&time-previous<gap)return false;this.last.set(type,time);return true;}
}
