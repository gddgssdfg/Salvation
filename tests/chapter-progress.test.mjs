import test from 'node:test';import assert from 'node:assert/strict';import {emptySave,sanitizeSave} from '../src/core.js';import {recordChapterClear,claimFirstClears} from '../src/chapter-progress.js';
test('旧存档不以wins推断章节；有效记录持久化且清洗非法值',()=>{const s=emptySave();s.runs=10;s.wins=10;delete s.chapterClears;assert.deepEqual(sanitizeSave(s).chapterClears,{lung:false,liver:false,heart:false,spleen:false,kidney:false});s.chapterClears={lung:true,liver:'true'};assert.deepEqual(sanitizeSave(s).chapterClears,{lung:true,liver:false,heart:false,spleen:false,kidney:false});});
test('普通分章通关只记一次，每日失败放弃不计，货币不变',()=>{const s=emptySave();for(const result of [{win:false,chapter:'lung'},{win:true,chapter:'lung',daily:{}},{win:true,chapter:'lung',abandoned:true},{win:true,chapter:'unknown'}])assert.equal(recordChapterClear(s,result),false);assert.equal(recordChapterClear(s,{win:true,chapter:'liver'}),true);assert.equal(s.chapterClears.lung,false);assert.equal(recordChapterClear(s,{win:true,chapter:'liver'}),false);assert.equal(recordChapterClear(s,{win:true,chapter:'lung'}),true);assert.equal(s.currency,0);assert.deepEqual(sanitizeSave(JSON.parse(JSON.stringify(s))).chapterClears,s.chapterClears);});

test('先肝后肺补发两章奖励，序列化后不能重复领',()=>{let s=emptySave();recordChapterClear(s,{win:true,chapter:'liver'});assert.equal(claimFirstClears(s).reward,0);recordChapterClear(s,{win:true,chapter:'lung'});assert.equal(claimFirstClears(s).reward,8);s=sanitizeSave(JSON.parse(JSON.stringify(s)));assert.equal(claimFirstClears(s).reward,0);assert.equal(s.currency,8);});
test('0.16旧章节记录可补领；全局wins与每日不产生首通奖励',()=>{const old=emptySave();old.chapterClears.lung=true;delete old.firstClearRewarded;const s=sanitizeSave(old);assert.equal(claimFirstClears(s).reward,3);assert.equal(claimFirstClears(s).reward,0);const daily=emptySave();daily.runs=20;daily.wins=20;recordChapterClear(daily,{win:true,chapter:'lung',daily:{}});assert.equal(claimFirstClears(daily).reward,0);});

test('older rotated saves backfill new chapter rewards only once',()=>{
 const old=emptySave();old.completedCycles=2;old.firstClearRewarded={lung:true,liver:true};
 let s=sanitizeSave(old);
 const {credited,chapters}=claimFirstClears(s);
 assert.equal(credited,22);assert.deepEqual(chapters,['heart','spleen','kidney']);
 s=sanitizeSave(JSON.parse(JSON.stringify(s)));assert.equal(claimFirstClears(s).credited,0);
});
test('fastest ordinary clear survives reload and ignores failure, daily and stale cycles',()=>{
 const s=emptySave();
 recordChapterClear(s,{chapter:'lung',win:true,time:125.364});
 recordChapterClear(s,{chapter:'lung',win:true,time:129.1});
 recordChapterClear(s,{chapter:'lung',win:true,abandoned:true,time:50});
 recordChapterClear(s,{chapter:'lung',win:false,time:40});
 recordChapterClear(s,{chapter:'lung',win:true,daily:{},time:30});
 assert.equal(s.chapterBest.lung,125364);
 s.completedCycles=1;
 s.chapterClears.lung=false;
 assert.equal(recordChapterClear(s,{chapter:'lung',cycle:1,win:true,time:10}),false);
 assert.equal(recordChapterClear(s,{chapter:'lung',cycle:2,win:true,time:121.999}),true);
 s.chapterBest.heart=-5;
 s.chapterBest.invalid=1;
 assert.deepEqual(sanitizeSave(JSON.parse(JSON.stringify(s))).chapterBest,{lung:121999});
 assert.deepEqual(sanitizeSave({version:1}).chapterBest,{});
});
test('封顶时返回实际到账与名义奖励，仍只领取一次',()=>{const s=emptySave();s.currency=999999;s.chapterClears={lung:true,liver:true};const r=claimFirstClears(s);assert.equal(r.reward,8);assert.equal(r.credited,1);assert.equal(s.currency,1000000);assert.equal(claimFirstClears(s).credited,0);});
