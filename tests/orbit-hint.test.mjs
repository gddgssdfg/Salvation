import test from 'node:test';
import assert from 'node:assert/strict';
import {emptySave,Game} from '../src/core.js';
import {orbitHint} from '../src/presentation.js';

function arena(weapon,offhand){
  const save=emptySave();
  save.completedCycles=1;
  return new Game(save,()=>.5,{weapon,offhand});
}
function place(g,x,radius=8){
  const e=g.spawn('runner');
  Object.assign(e,{x:g.player.x+x,y:g.player.y,warmup:0,radius});
  return e;
}
test('orbit hint uses live radius, target size and attack visibility',()=>{
  const g=arena('sword');
  assert.equal(orbitHint(g),'');
  const e=place(g,20);
  assert.match(orbitHint(g),/内侧/);
  e.x=g.player.x+76;
  assert.match(orbitHint(g),/圈上/);
  e.x=g.player.x+105;
  assert.match(orbitHint(g),/外侧/);
  e.radius=20;
  assert.match(orbitHint(g),/圈上/);
  g.player.range=54;
  assert.match(orbitHint(g),/外侧/);
  e.warmup=1;
  assert.equal(orbitHint(g),'');
  e.warmup=0;g.chapter={...g.chapter,clearPath:()=>false};
  assert.equal(orbitHint(g),'');
});
test('offhand-only, mixed radius, identical rings and non-orbit kits',()=>{
  for(const [main,off,distance,expected] of [
    ['bow','dual',48,'副手刃圈'],['sword','dual',48,'副手刃圈'],
    ['sword','dual',76,'主手刃圈'],['dual','dual',48,'主手刃圈'],
    ['bow','whisk',48,'']
  ]){
    const g=arena(main,off);place(g,distance);
    assert.equal(orbitHint(g),expected?'最近敌人已在'+expected+'上':'');
  }
});
