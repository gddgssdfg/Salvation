import {Heartbeat,insideRing} from './heartbeat.js';
import {Barrage,insideBarrage} from './barrage.js';
export function startBarrage(g,e){e.sequence=new Barrage({x:e.x,y:e.y,target:g.player});e.sequenceKind='barrage';return advanceSequence(g,e,0);}
export function advanceSequence(g,e,dt){
 const frame=e.sequence.update(dt,{target:g.player,casterAlive:e.hp>0,paused:g.phase!=='playing'});e.sequenceFrame=frame;
 for(const event of frame.events){if(event.type==='segmentStart'||event.type==='pulseStart')g.emit('enemyWarning',{kind:e.sequenceKind,caster:e.kind});
 if(event.type==='hitWindow'&&(event.geometry.shape==='ring'?insideRing(event.geometry,g.player):insideBarrage(event.geometry,g.player))&&g.chapter.clearPath(event.geometry,g.player,3))g.hurt(e.sequence.spec.damage,({heartbeat:'心脉震荡',barrage:'万木归束',flood:'涨潮水道',ebb:'退潮内环'})[e.sequenceKind]);}
 if(frame.finished){e.sequence=null;e.sequenceFrame=null;e.sequenceCooldown=e.sequenceKind==='heartbeat'?3:6.65;}return true;
}
export function updateTide(g,e,dt) {
  if (g.chapter.id !== 'kidney' || (e.kind !== 'elite' && e.kind !== 'boss')) return false;
  if (e.sequence) return advanceSequence(g,e,dt);
  e.sequenceCooldown = Math.max(0,(e.sequenceCooldown ?? 1.5)-dt);
  if (e.sequenceCooldown || Math.hypot(e.x-g.player.x,e.y-g.player.y)>380 || !g.chapter.clearPath(e,g.player,3)) return false;
  const boss = e.kind === 'boss';
  if (boss && e.sequenceKind === 'flood') {
    e.sequenceKind = 'ebb';
    e.sequence = new Heartbeat({x:e.x,y:e.y,rings:[210,105],timing:{damage:15,width:50,telegraph:.95}});
  } else {
    e.sequenceKind = 'flood';
    e.sequence = new Barrage({x:e.x,y:e.y,target:g.player,timing:{
      segments:boss?2:1,width:boss?84:60,length:400,telegraph:1,lockAt:.35,damage:boss?16:10
    }});
  }
  return advanceSequence(g,e,0);
}
export function updateHeartPulse(g,e,dt){
 if(g.chapter.id!=='heart'||(e.kind!=='boss'&&!e.pulseRings))return false;
 if(e.sequence)return advanceSequence(g,e,dt);
 e.sequenceCooldown=Math.max(0,(e.sequenceCooldown??2)-dt);
 const castRange = e.pulseRings ? e.pulseRings.at(-1) + 20 : 440;
 if(e.sequenceCooldown>0||Math.hypot(e.x-g.player.x,e.y-g.player.y)>castRange||!g.chapter.clearPath(e,g.player,3))return false;
 e.sequenceKind='heartbeat';e.sequence=new Heartbeat({x:e.x,y:e.y,rings:e.pulseRings,timing:e.pulseRings?{damage:8}:{}});return advanceSequence(g,e,0);
}
