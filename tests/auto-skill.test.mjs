import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
import {WEAPONS} from '../src/weapons.js';
for(const w of WEAPONS)test(w.id+' auto mode casts Q without spending other skill cooldowns',()=>{
 const g=new Game(undefined,()=>.5,{weapon:w.id});g.spawnClock=999;g.autoSkill=true;g.player.hp=10;g.player.invuln=999;
 for(let i=0;i<8;i++){const e=g.spawn('tank');Object.assign(e,{x:g.player.x+80,y:g.player.y,warmup:0,speed:0,hp:10000});}
 g.update(.01);assert.ok(g.player.skillCd>0);assert.deepEqual(g.player.skillCds,[0,0,0,0]);assert.ok(g.player.mp>=70-w.skills[0].cost);
});
test('auto mode waits for an active reachable target',()=>{
 const g=new Game();g.autoSkill=true;g.spawnClock=999;g.update(.01);assert.equal(g.player.skillCd,0);
 const e=g.spawn('tank');e.x=g.player.x+60;e.y=g.player.y;e.warmup=1;g.update(.01);assert.equal(g.player.skillCd,0);
});
