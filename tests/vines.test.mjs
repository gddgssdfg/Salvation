import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {updateVineCaster} from '../src/liver-combat.js';
const step=(g,n,input={})=>{for(let i=0;i<n;i++)g.update(.05,input);};
function setup(){const g=new Game(emptySave(),()=>.5,{chapter:'liver'});g.spawnClock=999;Object.assign(g.player,{x:1000,y:2080});const e=g.spawn('tank');Object.assign(e,{x:1250,y:2080,warmup:0,vineCooldown:0,speed:0});g.updateExploration();g.update(.05);return {g,e};}
test('蔓芽预警不伤害；藤区按周期伤害且重叠不加倍',()=>{
 const {g}=setup();assert.equal(g.hazards.length,1);step(g,19);assert.equal(g.player.hp,100);step(g,2);assert.equal(g.player.vineSlow,true);
 g.hazards.push({...g.hazards[0]});step(g,10);assert.equal(g.player.hp,97);assert.equal(g.hazards.length,2);
});
test('藤区减速不累加，冲刺不受减速影响，离开后恢复',()=>{
 const {g}=setup();step(g,22);g.player.invuln=100;let x=g.player.x;g.update(.05,{right:true});assert.ok(Math.abs(g.player.x-x-162*.65*.05)<1e-8);
 g.dash();x=g.player.x;g.update(.05,{right:true});assert.ok(Math.abs(g.player.x-x-162*3.8*.05)<1e-8);
 g.player.y+=200;g.update(.05);assert.equal(g.player.vineSlow,false);
});
test('暂停冻结藤区；施法者死亡清除；持续期结束消失',()=>{
 const {g,e}=setup();const before=structuredClone(g.hazards);g.phase='paused';step(g,30);assert.deepEqual(g.hazards,before);g.phase='playing';e.hp=0;g.update(.05);assert.equal(g.hazards.length,0);assert.equal(g.player.vineSlow,false);
 const b=setup();b.e.vineCooldown=100;step(b.g,125);assert.equal(b.g.hazards.length,0);
});
test('全场藤区上限6片，淘汰最早一片；肺境无藤区',()=>{
 const {g,e}=setup();const first=g.hazards[0];for(let i=0;i<7;i++){e.vineCooldown=0;e.vineRecovery=0;updateVineCaster(g,e,.05);}assert.equal(g.hazards.length,6);assert.equal(g.hazards.includes(first),false);
 const lung=new Game();const tank=lung.spawn('tank');tank.vineCooldown=0;assert.equal(updateVineCaster(lung,tank,.05),false);assert.equal(lung.hazards.length,0);
});
