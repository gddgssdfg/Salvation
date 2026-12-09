import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
test('damage feedback distinguishes absorbed hits and freezes while paused',()=>{
 const g=new Game();g.player.shield=20;g.hurt(10);assert.equal(g.player.hp,100);assert.equal(g.numbers.at(-1).text,'格挡');
 g.player.invuln=0;g.hurt(15);assert.equal(g.player.hp,95);assert.equal(g.numbers.at(-1).text,'-5');
 g.phase='paused';g.update(.05);assert.equal(g.player.hurtFlash,.25);
 g.phase='playing';g.update(.05);assert.ok(g.player.hurtFlash<.25);
});
test('boss warning waits before striking, strikes once, and missing owner cancels it',()=>{
 const g=new Game();g.spawnClock=999;const boss=g.spawn('boss');boss.warmup=999;
 const fx={type:'danger',x:g.player.x,y:g.player.y,radius:112,life:1.3,maxLife:1.3,fired:false,ownerId:boss.id};g.effects.push(fx);
 for(let i=0;i<19;i++)g.update(.05);assert.equal(g.player.hp,100);
 for(let i=0;i<4;i++)g.update(.05);assert.equal(g.player.hp,78);assert.equal(fx.fired,true);
 g.player.invuln=0;g.update(.05);assert.equal(g.player.hp,78);
 g.effects.push({...fx,life:.3,fired:false,ownerId:999});g.update(.05);assert.equal(g.player.hp,78);assert.ok(!g.effects.some(e=>e.ownerId===999));
});
