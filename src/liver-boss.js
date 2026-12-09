import {startBarrage,advanceSequence} from './sequence-combat.js';
import {LIVER_BOSS as spec} from './data/liver-boss.js';
export function bossProtected(e){return (e.bossTransition||0)>spec.transition.durationSec-spec.transition.invulnerableSec;}
export function bossAttackContains(c,p){
 const dx=p.x-c.x,dy=p.y-c.y,m=c.move;
 if(m.shape==='ring'){const d=Math.hypot(dx,dy);return d>=m.minRange&&d<m.range;}
 const along=dx*Math.cos(c.angle)+dy*Math.sin(c.angle),across=Math.abs(-dx*Math.sin(c.angle)+dy*Math.cos(c.angle));
 return along>=0&&along<=m.range&&across<=m.width/2;
}
export function updateLiverBoss(g,e,dt){
 if(g.chapter.id!=='liver'||e.kind!=='boss')return false;
 e.bossPhase??=1;e.bossCooldowns??=[0,0];e.bossNext??=0;
 if(e.bossPhase===1&&e.hp/e.maxHp<=.5){e.bossPhase=2;e.bossTransition=spec.transition.durationSec;e.bossCast=null;e.bossCooldowns=[0,0];g.hazards=g.hazards.filter(z=>z.ownerId!==e.id);g.emit('bossPhase');return true;}
 if(e.bossTransition>0){e.bossTransition=Math.max(0,e.bossTransition-dt);return true;}
 if(e.sequence)return advanceSequence(g,e,dt);
 e.sequenceCooldown=Math.max(0,(e.sequenceCooldown||0)-dt);
 e.bossCooldowns=e.bossCooldowns.map(t=>Math.max(0,t-dt));
 const c=e.bossCast;
 if(c){
 const m=c.move,previous=c.age;c.age+=dt;
 if(m.shape==='line'&&!c.locked){c.angle=Math.atan2(g.player.y-c.y,g.player.x-c.x);if(c.age>=m.lockAtSec)c.locked=true;}
 if(c.age>=m.telegraphSec&&previous<m.telegraphSec+m.activeSec&&!c.hit&&bossAttackContains(c,g.player)&&g.chapter.clearPath(c,g.player,3)){c.hit=true;g.hurt(m.damage,m.name);}
 const activeEnd=m.telegraphSec+m.activeSec;
 if(previous<activeEnd&&c.age>=activeEnd)e.bossCooldowns[c.index]=m.cooldownSec*(e.bossPhase===2?.7:1);
 if(c.age>=activeEnd+m.recoverySec)e.bossCast=null;
 return true;
 }
 const index=[e.bossNext,1-e.bossNext].find(i=>e.bossCooldowns[i]===0);
 if(index===undefined||Math.hypot(e.x-g.player.x,e.y-g.player.y)>560||!g.chapter.clearPath(e,g.player,3))return false;
 if(e.bossPhase===2&&(e.phaseCastCount||0)>=2&&e.sequenceCooldown===0){e.phaseCastCount=0;return startBarrage(g,e);}
 e.phaseCastCount=(e.phaseCastCount||0)+1;g.emit('enemyWarning',{kind:spec.moves[index].shape==='ring'?'ring':'boss',caster:e.kind});e.bossCast={index,move:spec.moves[index],x:e.x,y:e.y,angle:Math.atan2(g.player.y-e.y,g.player.x-e.x),age:0,locked:index===1,hit:false};e.bossNext=1-index;return true;
}
