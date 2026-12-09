import test from 'node:test';
import assert from 'node:assert/strict';
import {heroFrame,heroCrop} from '../src/animation.js';
import {Game} from '../src/core.js';
test('hero animation prioritizes death, recoil, attack, walk and idle',()=>{
 const p={hp:100,hurtFlash:0,attackTime:0,moving:false,motionClock:0};assert.equal(heroFrame(p,1).row,0);
 p.moving=true;p.motionClock=.25;assert.deepEqual(heroFrame(p,1),{row:1,column:2});
 p.attackTime=.2;assert.deepEqual(heroFrame(p,1),{row:2,column:2});
 p.hurtFlash=.2;assert.equal(heroFrame(p,1).row,3);p.hp=0;assert.deepEqual(heroFrame(p,1,2),{row:4,column:3});
});
test('all 20 measured crops stay in atlas and anchors stay in their frame',()=>{
 for(let r=0;r<5;r++)for(let c=0;c<4;c++){const f=heroCrop(r,c);assert.ok(f.x>=0&&f.y>=0&&f.x+f.width<=1254&&f.y+f.height<=1254);assert.ok(f.anchorX>=0&&f.anchorX<f.width);assert.ok(f.anchorY>=0&&f.anchorY<f.height);}
});
test('actual movement drives walk cycle, idle and pause freeze motion and facing persists',()=>{
 const g=new Game();g.spawnClock=999;g.update(.05,{left:true});assert.equal(g.player.moving,true);assert.equal(g.player.faceX,-1);assert.equal(g.player.motionClock,.05);
 g.update(.05,{});assert.equal(g.player.moving,false);assert.equal(g.player.motionClock,.05);assert.equal(g.player.faceX,-1);
 g.player.attackTime=.4;g.phase='paused';g.update(.05,{right:true});assert.equal(g.player.attackTime,.4);assert.equal(g.player.faceX,-1);
});
test('failed skill does not animate, successful skill does and pause freezes pose',()=>{
 const g=new Game();g.player.mp=0;assert.equal(g.skill(),false);assert.equal(g.player.attackTime,0);g.player.mp=70;assert.ok(g.skill());assert.equal(g.player.attackTime,.4);
 g.phase='paused';const before=heroFrame(g.player,g.time);g.update(.05);assert.deepEqual(heroFrame(g.player,g.time),before);
});
