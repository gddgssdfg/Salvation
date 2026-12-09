import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
function target(g,dx,warmup=0){const e=g.spawn('tank');Object.assign(e,{x:g.player.x+dx,y:g.player.y,warmup,hp:1000});return e;}
test('whisk sweep slows only targets struck inside its forward arc',()=>{
 const g=new Game(undefined,()=>.5,{weapon:'whisk'});g.attackClock=0;
 const front=target(g,80),rear=target(g,-100),spawning=target(g,90,1);
 g.autoAttack(.01);assert.ok(front.hp<1000);assert.equal(front.slowTime,1.2);
 assert.equal(rear.hp,1000);assert.equal(rear.slowTime||0,0);assert.equal(spawning.slowTime||0,0);
});
test('binding excludes spawning targets and preserves a longer existing slow',()=>{
 const g=new Game(undefined,()=>.5,{weapon:'whisk'});const active=target(g,80),spawning=target(g,90,1);active.slowTime=6;
 assert.equal(g.skill(1),true);assert.ok(active.hp<1000);assert.equal(active.slowTime,6);assert.equal(spawning.slowTime||0,0);
});
