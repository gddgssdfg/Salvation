import {WEAPONS} from './weapons.js';
export const FORGE_COSTS=[3,5,8];
export const FORGE_TRAITS={sword:'圆满：环刃数量 +1',blade:'圆满：防御 +2',spear:'圆满：攻击范围 +35',bow:'圆满：普通箭额外穿透 1 个目标',whisk:'圆满：每秒回灵 +0.6',dual:'圆满：冲刺冷却缩短 0.5 秒'};
export function cleanForge(value){return Object.fromEntries(WEAPONS.map(w=>[w.id,Number.isSafeInteger(value?.[w.id])?Math.max(0,Math.min(3,value[w.id])):0]));}
export function buyForge(save,id){
 if(!WEAPONS.some(w=>w.id===id))return false;
 const rank=save.forge?.[id]??0;if(!Number.isSafeInteger(rank)||rank<0||rank>=3||save.currency<FORGE_COSTS[rank])return false;
 save.forge=cleanForge(save.forge);save.currency-=FORGE_COSTS[rank];save.forge[id]=rank+1;return true;
}
export function applyForge(player,id,rank){
 player.damage*=1+.06*rank;
 if(rank<3)return;
 if(id==='sword')player.swords++;
 if(id==='blade')player.armor+=2;
 if(id==='spear')player.range+=35;
 if(id==='bow')player.boltPierce++;
 if(id==='whisk')player.regen+=.6;
 if(id==='dual')player.dashMaxCd-=.5;
}
