import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave,sanitizeSave} from '../src/core.js';
import {WEAPONS} from '../src/weapons.js';
import {advanceCycle} from '../src/chapter-progress.js';

function clearedSave(){
  const save=emptySave();
  for(const id of Object.keys(save.chapterClears))save.chapterClears[id]=true;
  return save;
}
function battle(main,offhand,save=clearedSave()){
  const g=new Game(save,()=>.5,{weapon:main,offhand});
  g.spawnClock=999;
  g.player.invuln=999;
  return g;
}
function target(g,range){
  const e=g.spawn('tank');
  Object.assign(e,{x:g.player.x+range,y:g.player.y,warmup:0,speed:0,hp:10000,maxHp:10000});
  assert.ok(g.chapter.clearPath(g.player,e));
  return e;
}
function advance(g,seconds){
  for(let frame=0;frame<seconds*60;frame++)g.update(1/60);
}
test('offhand unlock survives a cycle and is isolated from daily play',()=>{
  const save=clearedSave();
  save.offhand='bow';
  const partial=structuredClone(save);
  partial.chapterClears.lung=false;
  partial.wins=100;
  assert.equal(sanitizeSave(partial).offhand,null);
  assert.equal(battle('blade','bow',partial).offhand,null);
  assert.equal(new Game(save).offhand.id,'bow');
  assert.ok(advanceCycle(save));
  assert.equal(new Game(save).offhand.id,'bow');
  assert.equal(battle('blade',null,save).offhand,null);
  assert.equal(battle('blade','unknown',save).offhand,null);
  assert.equal(sanitizeSave({...save,offhand:'unknown'}).offhand,null);
  assert.equal(new Game(save,()=>.5,{offhand:'bow',daily:{element:'earth',lucky:null}}).offhand,null);
});
for (const main of WEAPONS) for(const off of WEAPONS){
  test(main.id+' / '+off.id+' both hit in ordinary combat',()=>{
    const g=battle(main.id,off.id);
    target(g,48);
    target(g,76);
    advance(g,3);
    const hits=g.events.filter(ev=>ev.type==='hit');
    assert.ok(hits.some(ev=>ev.weapon===main.id&&!ev.offhand));
    assert.ok(hits.some(ev=>ev.weapon===off.id&&ev.offhand));
    assert.equal(g.skillDefinition(0).name,main.skills[0].name);
  });
}
test('hand totals attribute identical weapons separately and cap overkill at remaining HP',()=>{
  const g=battle('bow','bow'), e=target(g,75);
  e.hp=50;
  g.hit(e,12.5);
  g.hit(e,100,true);
  g.hit(e,100,true);
  assert.deepEqual(g.handTotals,{main:{hits:1,damage:12.5},off:{hits:1,damage:37.5}});
  const fresh=battle('bow','bow');
  assert.deepEqual(fresh.handTotals,{main:{hits:0,damage:0},off:{hits:0,damage:0}});
});
test('direct skill damage counts once; burning ticks and protected targets add no direct damage',()=>{
  const g=battle('sword','bow'), e=target(g,110);
  g.player.elements=['fire'];
  assert.ok(g.skill(0));
  const direct=e.maxHp-e.hp;
  assert.ok(direct>0 && e.burnTime>0);
  assert.ok(Math.abs(direct-g.handTotals.main.damage)<1e-8);
  g.update(1/60);
  assert.ok(e.maxHp-e.hp>direct);
  assert.equal(g.handTotals.main.hits,1);
  assert.ok(Math.abs(direct-g.handTotals.main.damage)<1e-8);
  e.bossTransition=100;
  g.hit(e,100,true);
  assert.deepEqual(g.handTotals.off,{hits:0,damage:0});
});
test('a saved loadout restores both roles together; an explicit main overrides the saved choice',()=>{
  const save=clearedSave();
  save.mainWeapon='bow';save.offhand='spear';
  const restored=new Game(sanitizeSave(JSON.parse(JSON.stringify(save))),()=>.5);
  assert.equal(restored.weapon.id,'bow');assert.equal(restored.offhand.id,'spear');
  assert.equal(battle('blade',null,save).weapon.id,'blade');
  assert.equal(sanitizeSave({...save,mainWeapon:'unknown'}).mainWeapon,'sword');
  assert.equal(sanitizeSave({version:1}).mainWeapon,'sword');
});
test('ranged offhand alone hits distant target without inheriting enchantment or main damage',()=>{
  const save=clearedSave();
  save.forge.bow=3;
  const g=battle('blade','bow',save), e=target(g,290);
  g.player.elements=['fire'];
  g.player.damage=999;
  advance(g,1.2);
  assert.ok(Math.abs(10000-e.hp-34*1.18*.70)<1e-8);
  assert.ok(!e.burnTime);
  assert.equal(g.offhandStats.boltPierce,2);
});
test('double orbit shares an eight-blade ceiling and matching passive forge bonuses apply once',()=>{
  const save=clearedSave();
  save.forge.sword=save.forge.blade=3;
  const g=battle('sword','sword',save);
  g.player.swords=6;
  assert.equal(g.swords().length,8);
  assert.equal(g.swords().filter(s=>s.offhand).length,2);
  assert.equal(battle('blade','blade',save).player.armor,2);
  assert.equal(battle('bow','blade',save).player.armor,2);
});
