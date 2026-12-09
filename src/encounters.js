import {LUNG_EVENTS} from './data/lung-events.js';
export {LUNG_EVENTS};
const names={hp:'气血',mp:'灵力',damage:'伤害',speed:'移速',armor:'防御',regen:'每秒回灵',magnet:'吸收范围',skillPower:'技能倍率',orbitSpeed:'攻速系数',betel:'槟榔',smoke:'香烟'};
const floors={damage:1,speed:80,armor:-5,regen:.5,magnet:40,skillPower:.25};
export function pickEvents(rng,count=3,events=LUNG_EVENTS){const pool=[...events],result=[];for(let i=0;i<count&&pool.length;i++)result.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);return result;}
export function pickOutcome(choice,rng){if(choice.outcomes.length===1)return choice.outcomes[0];const roll=rng()*100;let sum=0;for(const o of choice.outcomes){sum+=o.weight;if(roll<sum)return o;}return choice.outcomes.at(-1);}
export function applyEncounterEffects(player,effects){
 const before={...player};
 for(const e of effects){
  if(e.op==='restore_hp')player.hp=Math.min(player.maxHp,player.hp+e.value);
  else if(e.op==='restore_mp')player.mp=Math.min(player.maxMp,player.mp+e.value);
  else if(e.op==='lose_hp')player.hp=Math.max(1,player.hp-e.value);
  else if(e.op==='lose_mp')player.mp=Math.max(0,player.mp-e.value);
  else if(e.op==='give_item')player[e.item]=Math.min(9,player[e.item]+e.value);
  else if(e.op==='add_stat'&&e.stat==='attackSpeedPct')player.orbitSpeed=Math.max(.25,player.orbitSpeed*(1+e.value));
  else if(e.op==='add_stat'&&Object.hasOwn(floors,e.stat))player[e.stat]=Math.max(floors[e.stat],player[e.stat]+e.value);
  else throw new Error('Unsupported encounter effect');
 }
 return Object.keys(names).filter(k=>player[k]!==before[k]).map(k=>({stat:k,name:names[k],before:before[k],after:player[k],delta:player[k]-before[k]}));
}
export function previewOutcome(player,outcome){return applyEncounterEffects({...player},outcome.effects);}
export function describeChanges(changes){return changes.length?changes.map(c=>c.name+' '+(c.delta>0?'+':'')+Number(c.delta.toFixed(2))+'（'+Number(c.after.toFixed(2))+'）').join(' · '):'实际数值无变化';}
