import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {medicineOutcome} from '../src/medicine.js';
function box(rng=()=>.5,save=emptySave()) {const g=new Game(save,rng);const e=g.spawn('elite');e.hp=0;g.cleanDead();assert.equal(g.phase,'upgrade');g.choose(g.choices[0].id);assert.equal(g.phase,'medicine');return g;}
test('medicine exact risk thresholds and unknown selection',()=>{
 assert.equal(medicineOutcome('risky',.099).lethal,true);assert.equal(medicineOutcome('risky',.1).loss,.35);assert.equal(medicineOutcome('risky',.4).loss,0);assert.equal(medicineOutcome('bad',0),null);
});
test('safe option keeps base reward, pauses combat, and resolves only once',()=>{
 const g=box();const time=g.time,hp=g.player.hp,count=g.buildHistory.length;g.update(.05);assert.equal(g.time,time);assert.equal(g.chooseMedicine('bad'),false);assert.equal(g.pendingMedicine,1);
 assert.ok(g.chooseMedicine('safe'));assert.equal(g.phase,'playing');assert.equal(g.player.hp,hp);assert.equal(g.buildHistory.length,count);assert.equal(g.player.elements.length,1);assert.equal(g.chooseMedicine('safe'),false);
});
test('balanced option never kills, grants exactly one extra choice',()=>{
 const g=box();g.player.hp=1;const count=g.buildHistory.length;g.chooseMedicine('balanced');assert.equal(g.player.hp,1);assert.equal(g.phase,'upgrade');g.choose(g.choices[0].id);assert.equal(g.phase,'playing');assert.equal(g.buildHistory.length,count+1);
});
test('risk death bypasses shield/invulnerability, ends once; revival preserves bonus',()=>{
 const g=box(()=>.01);g.player.shield=100;g.player.invuln=99;assert.ok(g.chooseMedicine('risky'));assert.equal(g.phase,'ended');assert.equal(g.player.hp,0);assert.equal(g.events.filter(e=>e.type==='end').length,1);assert.equal(g.chooseMedicine('risky'),false);
 const s=emptySave();s.talents.revive=true;const revived=box(()=>.01,s);revived.chooseMedicine('risky');assert.equal(revived.player.revives,0);assert.equal(revived.player.hp,Math.ceil(revived.player.maxHp*.4));assert.equal(revived.phase,'upgrade');assert.equal(revived.pendingUpgrades,1);
});
test('multiple elites queue separate boxes without losing their basic upgrades',()=>{
 const g=new Game(undefined,()=>.5);for(let i=0;i<2;i++){const e=g.spawn('elite');e.hp=0;}g.cleanDead();assert.equal(g.pendingMedicine,2);assert.equal(g.pendingUpgrades,1);
 for(let i=0;i<2;i++)g.choose(g.choices[0].id);assert.equal(g.phase,'medicine');g.chooseMedicine('safe');assert.equal(g.phase,'medicine');g.chooseMedicine('safe');assert.equal(g.phase,'playing');assert.equal(g.medicineHistory.length,2);assert.equal(g.buildHistory.length,2);
});
