import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {recentCase} from '../src/chapter-progress.js';

function run(style,cycles=1,daily=null){
  const save=emptySave();
  save.completedCycles=cycles;
  return new Game(save,()=>.5,{style,daily});
}
test('首轮、每日及旧配置走普通规则，后续每局独立选法',()=>{
  for(const g of [run('flow',0),run('ward',1,{element:'wood',lucky:null}),run('invalid')]){
    assert.equal(g.style.id,'plain');
    assert.equal(g.rerolls,1);
  }
  assert.equal(recentCase(run('ward').finish(false,true)).style,'ward');
  assert.equal(recentCase({chapter:'lung',win:false,time:1}).style,'plain');
});
test('踏息只在可见活敌附近的有效闪避回灵，实际回复受上限约束',()=>{
  const g=run('flow'),p=g.player;
  assert.equal(p.regen,2);
  p.mp=20;
  assert.ok(g.dash());assert.equal(p.mp,20);
  const e=g.spawn('cell');Object.assign(e,{x:p.x+30,y:p.y,warmup:0});
  p.dashCd=0;assert.ok(g.dash());assert.equal(p.mp,29);
  assert.equal(g.dash(),false);assert.equal(p.mp,29);
  p.dashCd=0;p.mp=p.maxMp-2;assert.ok(g.dash());assert.equal(p.mp,p.maxMp);
  p.dashCd=0;e.hp=0;p.mp=0;assert.ok(g.dash());assert.equal(p.mp,0);
});
test('守脉首个秘境连续选两张，次个只选一张，两个阵都缩短驻守',()=>{
  const g=run('ward');
  assert.equal(g.rerolls,0);
  for(const [index,l] of g.landmarks.filter(l=>l.kind==='trial').entries()){
    Object.assign(g.player,{x:l.x,y:l.y});l.active=true;
    g.updateLandmarks(13.9);
    assert.equal(l.completed,false);
    g.updateLandmarks(.11);
    assert.equal(l.duration,14);
    assert.ok(g.choose(g.choices[0].id));
    if(!index){assert.equal(g.phase,'upgrade');assert.ok(g.choose(g.choices[0].id));}
    assert.equal(g.phase,'playing');
  }
  assert.equal(g.secretsCompleted,2);
  assert.equal(g.buildHistory.length,3);
});
