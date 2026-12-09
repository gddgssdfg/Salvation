import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave,sanitizeSave} from '../src/core.js';
import {CHAPTER_ORDER,advanceCycle,cycleReady,claimFirstClears,recordChapterClear} from '../src/chapter-progress.js';
import {storyFor} from '../src/presentation.js';

test('旧病历保留五章进度，在医院主动开始后才增加体质',()=>{
  const old=emptySave();
  delete old.completedCycles;
  old.stats.endurance=3;
  old.talents.revive=true;
  old.forge.bow=2;
  old.currency=50;
  old.runs=12;
  old.wins=5;
  for(const id of CHAPTER_ORDER) old.chapterClears[id]=true;
  const save=sanitizeSave(old);
  assert.equal(save.completedCycles,0);
  assert.ok(cycleReady(save));
  assert.equal(claimFirstClears(save).credited,30);
  assert.equal(new Game(save).player.hp,130);
  const retained=structuredClone(save);
  assert.ok(advanceCycle(save));
  assert.equal(advanceCycle(save),false);
  const expectedFlags=Object.fromEntries(CHAPTER_ORDER.map(id=>[id,false]));
  assert.deepEqual(save,{...retained,completedCycles:1,chapterClears:expectedFlags});
  assert.deepEqual(sanitizeSave(JSON.parse(JSON.stringify(save))),save);
  const next=new Game(save);
  assert.equal(next.player.hp,145);
  assert.equal(next.player.maxHp,145);
  assert.equal(next.player.armor,3);
  assert.equal(next.player.revives,1);
  assert.match(storyFor('departure',null,'lung',2)[0].title,/第 2 轮/);
});

test('医院病历只读回最近五次有效记录，旧存档从空列表开始',()=>{
  const old=emptySave();
  delete old.recentCases;
  assert.deepEqual(sanitizeSave(old).recentCases,[]);
  old.recentCases=Array.from({length:7},(_,i)=>({chapter:'lung',cycle:2,win:false,time:i+.7,defeatCause:'病细胞近身攻击'}));
  const saved=sanitizeSave(old);
  assert.deepEqual(saved.recentCases.map(r=>r.time),[0,1,2,3,4]);
  assert.equal(saved.recentCases[0].defeatCause,'病细胞近身攻击');
  old.recentCases=[null,{chapter:'invalid',win:false,time:1},{chapter:'lung',win:true,time:10,defeatCause:'过期'}];
  assert.equal(sanitizeSave(old).recentCases.length,1);
  assert.equal(sanitizeSave(old).recentCases[0].defeatCause,'');
});

test('跨轮结算、每日挑战及重复奖励隔离，第二次轮回继续叠加',()=>{
  const save=emptySave();
  save.completedCycles=1;
  save.firstClearRewarded={lung:true,liver:true,heart:true,spleen:true,kidney:true};
  const daily=new Game(save,()=>.5,{daily:{element:'wood',lucky:null}});
  assert.equal(daily.player.maxHp,100);
  assert.equal(recordChapterClear(save,daily.finish(true)),false);
  for(const chapter of CHAPTER_ORDER){
    assert.equal(advanceCycle(save),false);
    assert.equal(recordChapterClear(save,{chapter,win:true,cycle:1}),false);
    const g=new Game(save,()=>.5,{chapter});
    const result=g.finish(true);
    assert.equal(result.cycle,2);
    assert.equal(recordChapterClear(save,result),true);
    assert.equal(recordChapterClear(save,result),false);
  }
  assert.equal(claimFirstClears(save).credited,0);
  assert.equal(advanceCycle(save),true);
  assert.equal(new Game(save).player.hp,130);
});

test('致命一击才写败因，复活、放弃及胜利不会沿用之前的来源',()=>{
  const save=emptySave();
  save.talents.revive=true;
  const g=new Game(save);
  g.hurt(999,'涨潮水道');
  assert.equal(g.lastResult,null);
  g.player.invuln=0;
  g.hurt(999,'退潮内环');
  assert.equal(g.lastResult.defeatCause,'退潮内环');
  assert.match(storyFor('return',g.lastResult)[0].text,/退潮内环/);
  assert.equal(new Game().finish(false,true).defeatCause,null);
  assert.equal(new Game().finish(true).defeatCause,null);
});

test('超时和药箱的致命结果能追溯到各自的原因',()=>{
  const g=new Game();
  g.time=g.chapter.TIMING.end;
  g.update(.01);
  assert.match(g.lastResult.defeatCause,/时限/);
  const risky=new Game(emptySave(),()=>0);
  risky.pendingMedicine=1;
  risky.openMedicine();
  risky.chooseMedicine('risky');
  assert.match(risky.lastResult.defeatCause,/药箱/);
});
