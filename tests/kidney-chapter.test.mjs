import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave,sanitizeSave} from '../src/core.js';
import {updateTide} from '../src/sequence-combat.js';
import {nextChapter,recordChapterClear} from '../src/chapter-progress.js';
import {storyFor} from '../src/presentation.js';

test('肾境双叶连通，三个奇遇结算后能记录破境并重读存档',()=>{
  const save=emptySave();
  for(const chapter of ['lung','liver','heart','spleen']) recordChapterClear(save,{win:true,chapter});
  const g=new Game(save,()=>.5,{chapter:nextChapter(save)});
  assert.equal(g.chapter.id,'kidney');
  const flow=g.chapter.createFlow(g.player);
  for(const l of g.landmarks) {
    assert.ok(g.chapter.canOccupy(l.x,l.y,12));
    assert.ok(flow[g.chapter.tileAt(l.x,l.y)]>=0);
  }
  const sites=g.landmarks.filter(l=>l.kind==='encounter');
  assert.equal(new Set(sites.map(l=>l.event.id)).size,3);
  for(const l of sites) {
    assert.ok(g.chapter.encounterPool.includes(l.event));
    Object.assign(g.player,{x:l.x,y:l.y});
    assert.ok(g.interact() && g.chooseEncounter(l.event.choices[0].id) && g.closeEncounter());
  }
  g.spawn('boss').hp=0;
  g.cleanDead();
  assert.ok(recordChapterClear(save,g.lastResult));
  const restored=sanitizeSave(JSON.parse(JSON.stringify(save)));
  assert.ok(restored.chapterClears.kidney);
  assert.equal(nextChapter(restored),null);
  assert.deepEqual(storyFor('return',g.lastResult).map(s=>s.scene),['room','doctor']);
});

test('肾魇锁定潮道后可侧移，退潮按由远到近的顺序命中',()=>{
  const g=new Game(emptySave(),()=>.5,{chapter:'kidney'});
  const e=g.spawn('boss');
  Object.assign(e,{x:2120,y:1400,sequenceCooldown:0});
  Object.assign(g.player,{x:2330,y:1400});
  const hits=[];
  g.hurt=amount=>hits.push(amount);
  const advance=n=>{for(let i=0;i<n;i++)updateTide(g,e,.05)};
  advance(9);
  assert.equal(e.sequenceKind,'flood');
  g.player.y+=90;
  advance(15);
  assert.deepEqual(hits,[]);
  while(e.sequence) advance(1);
  g.player.y=1400;
  e.sequenceCooldown=0;
  advance(1);
  assert.equal(e.sequenceKind,'ebb');
  assert.equal(e.sequenceFrame.radius,210);
  const before=hits.length;
  advance(20);
  assert.equal(hits.length,before+1);
  g.player.x=2225;
  advance(38);
  assert.equal(e.sequenceFrame.radius,105);
  assert.deepEqual(hits.slice(before),[15,15]);
});