import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, emptySave, buyTalent, sanitizeSave } from '../src/core.js';
import { WEAPONS } from '../src/weapons.js';
const targetFor=g=>{const e=g.spawn('tank');e.x=g.player.x+Math.min(g.player.range,100);e.y=g.player.y;e.speed=0;e.warmup=0;e.hp=e.maxHp=10000;return e;};
for(const weapon of WEAPONS){
  test(`${weapon.id} automatically attacks a reachable target`,()=>{
    const g=new Game(undefined,()=>.5,{weapon:weapon.id});g.spawnClock=999;g.player.invuln=999;
    const e=targetFor(g);if(weapon.pattern==='orbit')e.x=g.player.x+g.player.range;
    for(let i=0;i<120;i++)g.update(1/60);
    assert.ok(e.hp<10000);assert.equal(g.weapon.id,weapon.id);
  });
  for(let slot=0;slot<4;slot++)test(`${weapon.id}: ${weapon.skills[slot].name} spends mana, applies effect and respects cooldown`,()=>{
    const g=new Game(undefined,()=>.5,{weapon:weapon.id});g.spawnClock=999;g.player.invuln=999;g.player.mp=200;g.player.maxMp=200;g.player.hp=10;
    const e=targetFor(g),def=weapon.skills[slot];if(def.kind==='rush'){g.player.dx=1;g.player.dy=0;}
    assert.equal(g.skill(slot),true);assert.equal(g.player.mp,200-def.cost);assert.ok(g.skillCooldown(slot)>0);assert.equal(g.skill(slot),false);
    if(def.kind==='heal')assert.equal(g.player.hp,40);
    else if(def.kind==='shield')assert.equal(g.player.shield,def.power);
    else if(def.kind==='haste')assert.equal(g.player.hasteTime,5);
    else if(def.kind==='volley')assert.equal(g.projectiles.length,def.count);
    else assert.ok(e.hp<10000,def.name);
  });
}
test('arrow collides with world boundary without persisting indefinitely',()=>{
  const g=new Game(undefined,Math.random,{weapon:'bow'});g.spawnClock=999;g.fireBolts(0,1,20,3000,4);
  for(let i=0;i<360;i++)g.update(1/60);assert.equal(g.projectiles.length,0);
});
test('special talent purchase is permanent, costs once, and migrates old saves',()=>{
  const save=emptySave();save.currency=12;assert.equal(buyTalent(save,'revive'),true);assert.equal(save.currency,4);assert.equal(buyTalent(save,'revive'),false);assert.equal(buyTalent(save,'bad'),false);
  assert.equal(sanitizeSave(JSON.parse(JSON.stringify(save))).talents.revive,true);
  assert.equal(sanitizeSave({version:1,currency:1,stats:{}}).talents.revive,false);
});
test('revival is once per run and shield absorbs before health',()=>{
  const save=emptySave();save.talents.revive=true;const g=new Game(save);g.hurt(999);assert.equal(g.phase,'playing');assert.equal(g.player.hp,40);assert.equal(g.player.revives,0);
  g.player.invuln=0;g.player.shield=30;g.hurt(20);assert.equal(g.player.hp,40);assert.equal(g.player.shield,10);
  g.player.invuln=0;g.hurt(999);assert.equal(g.phase,'ended');
});
