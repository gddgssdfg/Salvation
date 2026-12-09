import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/core.js';
import { OVERCOMES, affinityMultiplier, elementalMultiplier, resonanceFor } from '../src/elements.js';
const target=g=>{const e=g.spawn('tank');e.x=g.player.x+50;e.y=g.player.y;e.hp=e.maxHp=1000;e.warmup=0;e.speed=0;return e;};
test('five elemental overcoming relationships are complete and directional',()=>{
  for(const [a,b] of Object.entries(OVERCOMES)){assert.equal(affinityMultiplier(a,b),1.25);assert.equal(affinityMultiplier(b,a),.85);assert.equal(affinityMultiplier(a,a),1);}
  assert.equal(elementalMultiplier([],'metal'),1);
  assert.ok(elementalMultiplier(['fire'],'metal')>elementalMultiplier(['water'],'metal'));
});
test('generating pairs activate resonances, unrelated pairs do not',()=>{
  assert.equal(resonanceFor(['wood','fire'])[0].name,'木火通明');assert.equal(resonanceFor(['wood','metal']).length,0);
  assert.equal(resonanceFor(['water','wood','fire']).length,2);
});
test('water slows only targets hit; fire burns over time; wood restores health',()=>{
  const g=new Game(undefined,()=>.5);g.spawnClock=999;g.player.invuln=999;g.player.elements=['water','fire','wood'];g.player.hp=50;
  const e=target(g),other=target(g);other.x+=250;g.hit(e,10);
  assert.ok(e.slowTime>0);assert.equal(other.slowTime,undefined);assert.ok(e.burnTime>0);assert.ok(g.player.hp>50);
  const hp=e.hp;g.update(.05);assert.ok(e.hp<hp);
});
test('earth shield does not reduce a larger skill shield',()=>{
  const g=new Game(undefined,()=>.5);g.player.elements=['earth'];g.player.shield=40;g.player.shieldTime=6;g.hit(target(g),10);assert.equal(g.player.shield,40);
  g.player.shield=0;g.hit(target(g),10);assert.equal(g.player.shield,1);
});
test('three elite rewards preserve distinct elements and primary attribute',()=>{
  const g=new Game(undefined,()=>.2);
  for(let i=0;i<3;i++){if(g.phase==='upgrade')g.choose(g.choices[0].id);const e=target(g);e.kind='elite';e.hp=0;g.cleanDead();}
  assert.equal(g.player.elements.length,3);assert.equal(new Set(g.player.elements).size,3);assert.equal(g.player.element,g.player.elements[2]);
});
test('metal-water resonance restores mana and emits bounded resonance events',()=>{
  const g=new Game(undefined,()=>.5);g.player.elements=['metal','water'];g.player.mp=10;const e=target(g);
  for(let i=0;i<5;i++)g.hit(e,1);assert.ok(g.player.mp>10);assert.equal(g.events.filter(e=>e.type==='resonance').length,1);
});
