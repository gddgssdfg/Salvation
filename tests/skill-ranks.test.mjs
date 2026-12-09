import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {WEAPONS} from '../src/weapons.js';
for(const w of WEAPONS)test(w.id+' individual skills rank independently and leave pool at cap',()=>{
 const g=new Game(emptySave(),()=>.5,{weapon:w.id});
 for(let slot=0;slot<4;slot++){
  const base=g.skillDefinition(slot);for(let rank=1;rank<=3;rank++){
   const option=g.upgradePool().find(u=>u.id==='skill-rank-'+slot);assert.ok(option);g.phase='upgrade';g.choices=[option];assert.ok(g.choose(option.id));
   const upgraded=g.skillDefinition(slot);assert.equal(g.player.skillRanks[slot],rank);assert.equal(upgraded.power,w.skills[slot].power*(1+.25*rank));assert.ok(upgraded.cooldown<=base.cooldown);assert.equal(upgraded.cost,base.cost);
  }
  assert.equal(g.upgradePool().some(u=>u.id==='skill-rank-'+slot),false);
 }
 assert.deepEqual(new Game(emptySave(),()=>.5,{weapon:w.id}).player.skillRanks,[0,0,0,0]);
});
test('refined heal, shield and haste apply their actual effect and cooldown',()=>{
 const heal=new Game(undefined,()=>.5,{weapon:'whisk'});heal.player.skillRanks[2]=3;heal.player.hp=1;heal.skill(2);assert.equal(heal.player.hp,53.5);assert.equal(heal.player.skillCds[2],22*.85);
 const shield=new Game(undefined,()=>.5,{weapon:'blade'});shield.player.skillRanks[2]=2;shield.skill(2);assert.equal(shield.player.shield,60);
 const haste=new Game(undefined,()=>.5,{weapon:'bow'});haste.player.skillRanks[2]=3;haste.skill(2);assert.equal(haste.player.hasteTime,8);
});
test('ranked damage and binding duration are applied; reroll does not grant ranks',()=>{
 const g=new Game(undefined,()=>.5,{weapon:'whisk'});g.player.skillRanks[1]=3;const e=g.spawn('tank');Object.assign(e,{x:g.player.x+80,y:g.player.y,hp:1000,warmup:0});g.skill(1);assert.equal(e.hp,1000-45*1.75);assert.equal(e.slowTime,7);
 const before=[...g.player.skillRanks];g.grantUpgrade();g.reroll();assert.deepEqual(g.player.skillRanks,before);assert.ok(g.choices.every(c=>c.id!=='skill-rank-1'));
});
