import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {CHAPTER_ORDER} from '../src/chapter-progress.js';
import {trackPoint,currentRoute} from '../src/map-route.js';

test('五境满状态保留泉眼和追踪，实际饮用一次后结束追踪',()=>{
  for(const chapter of CHAPTER_ORDER){
    const g=new Game(emptySave(),()=>.5,{chapter});
    const point=g.landmarks.find(l=>l.kind==='spring');
    Object.assign(g.player,{x:point.x,y:point.y});
    trackPoint(g,point.id);
    assert.equal(g.interact(),false);
    assert.equal(point.completed,false);
    assert.equal(currentRoute(g).point,point);
    assert.equal(g.events.some(e=>e.type==='spring'),false);
    g.player.mp-=3.5;
    const expected=g.springRecovery();
    assert.deepEqual(expected,{hp:0,mp:3.5,label:'灵力 +3.5'});
    assert.ok(g.interact());
    assert.equal(g.events.at(-1).recovery,expected.label);
    assert.equal(g.player.mp,g.player.maxMp);
    assert.equal(g.interact(),false);
    assert.equal(currentRoute(g),null);
  }
});
test('药引通脉采用强化上限，两项资源各自按缺口封顶',()=>{
  const save=emptySave(); save.talents.spring=true;
  const g=new Game(save);
  g.player.hp=10;g.player.mp=0;
  assert.deepEqual(g.springRecovery(),{hp:65,mp:50,label:'气血 +65 · 灵力 +50'});
  g.player.hp=99;g.player.mp=69;
  assert.deepEqual(g.springRecovery(),{hp:1,mp:1,label:'气血 +1 · 灵力 +1'});
});