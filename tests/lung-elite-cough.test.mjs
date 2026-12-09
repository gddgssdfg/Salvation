import assert from 'node:assert/strict';
import test from 'node:test';
import {Game} from '../src/core.js';
import {updateLungElite} from '../src/lung-elite.js';

function arena(){
  const g=new Game(undefined,()=>.5);
  g.spawnClock=999;
  Object.assign(g.player,{x:1740,y:1260});
  g.updateExploration();
  const e=g.spawn('elite');
  Object.assign(e,{x:1620,y:1260,warmup:0,coughCooldown:0,speed:0});
  return {g,e};
}
function step(g,n,input={}){
  for(let i=0;i<n;i++)g.update(.05,input);
}
const marks=g=>g.effects.filter(f=>f.attack==='cough');
test('milestone elite locks both marks, warns before impact and stops tracking',()=>{
  const {g,e}=arena();
  step(g,1);
  assert.deepEqual(marks(g).map(f=>[f.x,f.y]),[[1740,1260],[1828,1260]]);
  assert.equal(g.events.filter(ev=>ev.kind==='cough').length,1);
  const hp=g.player.hp;
  step(g,17);assert.equal(g.player.hp,hp);
  step(g,6);assert.equal(g.player.hp,hp-14);
  assert.equal(e.x,1620);
  step(g,20);assert.equal(g.player.hp,hp-14);
});
test('lateral movement avoids both hits and straight retreat can reach the second mark',()=>{
  for(const direction of ['down','right']){
    const {g}=arena(),hp=g.player.hp;
    step(g,1);step(g,11,{[direction]:true});step(g,25);
    assert.equal(g.player.hp,direction==='down'?hp:hp-14);
  }
});
test('death cancels marks; blocked retreat and blocked line of sight suppress placement',()=>{
  const {g,e}=arena();step(g,1);e.hp=0;step(g,1);
  assert.equal(marks(g).length,0);
  const other=arena();
  other.g.chapter={...other.g.chapter,canOccupy:()=>false};
  assert.ok(updateLungElite(other.g,other.e,.05));assert.equal(marks(other.g).length,1);
  for(const disabled of ['daily','wall','chapter']){
    const {g,e}=arena();
    if(disabled==='daily')g.daily={};
    else g.chapter={...g.chapter,...(disabled==='wall'?{clearPath:()=>false}:{id:'liver'})};
    assert.equal(updateLungElite(g,e,.05),false);assert.equal(marks(g).length,0);
  }
});
