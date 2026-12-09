import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
import {cellFrame} from '../src/animation.js';
test('cell recoil and dissolve override looping movement and stay in bounds',()=>{
 assert.deepEqual(cellFrame({id:1},0),{row:0,column:1});assert.deepEqual(cellFrame({recoil:.24},0),{row:1,column:0});
 assert.equal(cellFrame({recoil:.01},10).column,3);assert.deepEqual(cellFrame({deathLife:.6,recoil:.2},10),{row:2,column:0});assert.deepEqual(cellFrame({deathLife:0},10),{row:2,column:3});
});
test('cell death is visual-only, rewards once, freezes when paused and expires',()=>{
 const g=new Game(undefined,()=>.5);g.spawnClock=999;const e=g.spawn('cell');e.hp=0;g.cleanDead();
 assert.equal(g.enemies.length,0);assert.equal(g.kills,1);assert.equal(g.drops.length,1);const fx=g.effects.find(f=>f.type==='cellDeath');assert.equal(fx.life,.6);
 g.cleanDead();assert.equal(g.kills,1);assert.equal(g.effects.filter(f=>f.type==='cellDeath').length,1);
 g.phase='paused';g.update(.05);assert.equal(fx.life,.6);g.phase='playing';for(let i=0;i<13;i++)g.update(.05);assert.equal(g.effects.some(f=>f.type==='cellDeath'),false);
});
test('recoil follows actual damage and does not change spawn immunity',()=>{
 const g=new Game();g.spawnClock=999;const e=g.spawn('cell');e.x=g.player.x+80;e.y=g.player.y;e.warmup=1;
 g.areaAttack(g.player,200,1);assert.equal(e.recoil,undefined);e.warmup=0;g.hit(e,1);assert.equal(e.recoil,.24);
 g.phase='paused';g.update(.05);assert.equal(e.recoil,.24);
});
