import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {CHAPTER_ORDER} from '../src/chapter-progress.js';
import {trackable,trackPoint,currentRoute,mapName} from '../src/map-route.js';

test('五境从每个地标都可沿可通行线段追踪其余地标，移动后重算，原格复用',()=>{
  for(const chapter of CHAPTER_ORDER){
    const g=new Game(emptySave(),()=>.5,{chapter});
    g.time=100;
    for(const target of g.landmarks.filter(l=>trackable(g,l))) {
      trackPoint(g,target.id);
      for(const origin of g.landmarks) {
        Object.assign(g.player,{x:origin.x,y:origin.y});
        const path=currentRoute(g).steps;
        assert.equal(path.at(-1),target);
        let previous=g.player;
        for(const step of path){
          assert.ok(g.chapter.clearPath(previous,step,12),chapter+' '+target.name);
          previous=step;
        }
        assert.equal(currentRoute(g).steps,path);
      }
    }
  }
});

test('保留未探索信息和奖池预告时点，结算、取消及换局时清除追踪',()=>{
  const g=new Game();
  const machine=g.landmarks.find(l=>l.event?.id==='pulse_machine');
  g.discovered.clear();
  assert.equal(mapName(g,machine),'未探明');
  assert.equal(trackable(g,machine),false);
  g.time=70;
  assert.equal(mapName(g,machine),machine.name);
  trackPoint(g,machine.id);
  assert.equal(currentRoute(g).point,machine);
  machine.completed=true;
  assert.equal(currentRoute(g),null);
  const trial=g.landmarks.find(l=>l.kind==='trial');
  trackPoint(g,trial.id);
  assert.equal(mapName(g,trial),'未探明');
  assert.equal(currentRoute(new Game()),null);
  trackPoint(g,'');
  assert.equal(currentRoute(g),null);
});
