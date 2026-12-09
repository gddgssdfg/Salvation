import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
function setup(chapter='liver'){const g=new Game(emptySave(),()=>.5,{chapter});Object.assign(g.player,{x:1000,y:2080});g.spawnClock=999;const e=g.spawn('runner');Object.assign(e,{x:1250,y:2080,warmup:0,castCooldown:0});g.updateExploration();return {g,e};}
const step=(g,n)=>{for(let i=0;i<n;i++)g.update(.05);};
test('孢子先预警后伤害，锁定落点不跟踪，暂停冻结',()=>{
 const {g,e}=setup();g.update(.05);const fx=g.effects.find(f=>f.attack==='spore');assert.ok(fx);assert.equal(g.player.hp,100);assert.equal(fx.x,1000);assert.equal(e.x,1250);
 const life=fx.life;g.phase='paused';step(g,20);assert.equal(fx.life,life);assert.equal(g.player.hp,100);g.phase='playing';
 step(g,10);assert.equal(g.player.hp,100);step(g,9);assert.equal(g.player.hp,88);step(g,5);assert.equal(g.player.hp,88);
});
test('离开锁定圈可躲避，施法者死亡取消',()=>{
 const {g}=setup();g.update(.05);g.player.y+=150;step(g,25);assert.equal(g.player.hp,100);
 const second=setup();second.g.update(.05);second.e.hp=0;step(second.g,25);assert.equal(second.g.player.hp,100);assert.equal(second.g.effects.some(f=>f.attack==='spore'),false);
});
test('墙后目标不触发施法，冷却期间不连续生成，肺境不启用',()=>{
 const {g,e}=setup();g.player.x=5;g.player.y=5;g.update(.05);assert.equal(g.effects.some(f=>f.attack==='spore'),false);
 const b=setup();b.g.update(.05);const cd=b.e.castCooldown;step(b.g,10);assert.ok(b.e.castCooldown<cd);assert.equal(b.g.effects.filter(f=>f.attack==='spore').length,1);
 const a=setup('lung');a.g.update(.05);assert.equal(a.g.effects.some(f=>f.attack==='spore'),false);
});
