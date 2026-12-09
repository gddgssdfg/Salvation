import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, UPGRADES } from '../src/core.js';
test('betel heals once, spends inventory, and temporarily reduces defense',()=>{
  const g=new Game();g.player.hp=30;assert.equal(g.useItem('betel'),true);assert.equal(g.player.hp,70);assert.equal(g.player.betel,0);assert.equal(g.useItem('betel'),false);
  g.hurt(10);assert.equal(g.player.hp,56);g.player.invuln=0;g.player.betelTime=0;g.hurt(10);assert.equal(g.player.hp,46);
});
test('smoke restores mana and reduces damage while active',()=>{
  const g=new Game(undefined,()=>.5);g.player.mp=0;assert.equal(g.useItem('smoke'),true);assert.equal(g.player.mp,35);
  const e=g.spawn('tank');e.hp=1000;g.hit(e,100);assert.equal(e.hp,915);g.player.smokeTime=0;g.hit(e,100);assert.equal(e.hp,815);
});
test('combined item drain stops at one health but does not protect from enemies',()=>{
  const g=new Game();g.spawnClock=999;g.player.hp=1.1;g.player.mp=0;g.player.betelTime=5;g.player.smokeTime=5;
  for(let i=0;i<60;i++)g.update(1/60);
  assert.equal(g.player.hp,1);assert.ok(g.player.mp>6.9);assert.equal(g.phase,'playing');g.hurt(10);assert.equal(g.phase,'ended');
});
test('item use is blocked while paused and loot adds inventory without auto-use',()=>{
  const g=new Game();g.phase='paused';assert.equal(g.useItem('smoke'),false);g.phase='playing';g.player.hp=20;
  g.drops.push({x:g.player.x,y:g.player.y,type:'betel',value:1});g.update(1/60);assert.equal(g.player.betel,2);assert.equal(g.player.hp,20);
});
test('tradeoff upgrades preserve safe lower bounds across repeated choices',()=>{
  const g=new Game();for(let i=0;i<20;i++){for(const id of ['bill','permit','drip'])UPGRADES.find(u=>u.id===id).apply(g);}
  assert.ok(g.player.maxHp>=40);assert.ok(g.player.hp<=g.player.maxHp);assert.ok(g.player.regen>=.5);assert.ok(g.player.speed>=80);
});
