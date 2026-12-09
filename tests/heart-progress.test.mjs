import test from 'node:test';
import assert from 'node:assert/strict';
import {emptySave,sanitizeSave} from '../src/core.js';
import {recordChapterClear,claimFirstClears,nextChapter} from '../src/chapter-progress.js';
test('心境胜利持久化且不虚增首通奖励',()=>{let s=emptySave();assert.equal(recordChapterClear(s,{win:true,chapter:'heart'}),true);s=sanitizeSave(JSON.parse(JSON.stringify(s)));assert.equal(s.chapterClears.heart,true);assert.equal(recordChapterClear(s,{win:true,chapter:'heart'}),false);assert.equal(claimFirstClears(s).credited,0);assert.equal(s.currency,0);});
test('旧存档心境默认未通关，非法值不接受',()=>{for(const heart of [undefined,1,'true',{},null]){const s=emptySave();s.chapterClears.heart=heart;assert.equal(sanitizeSave(s).chapterClears.heart,false);}});
test('每日、放弃和失败不记录心境',()=>{for(const result of [{win:true,daily:{}},{win:true,abandoned:true},{win:false}]){const s=emptySave();assert.equal(recordChapterClear(s,{chapter:'heart',...result}),false);assert.equal(s.chapterClears.heart,false);}});
test('医院依序前往肝心，已全通时没有下一章；乱序通关不跳过肝境',()=>{const s=emptySave();assert.equal(nextChapter(s),null);recordChapterClear(s,{win:true,chapter:'lung'});assert.equal(nextChapter(s),'liver');recordChapterClear(s,{win:true,chapter:'liver'});assert.equal(nextChapter(s),'heart');recordChapterClear(s,{win:true,chapter:'heart'});assert.equal(nextChapter(s),'spleen');recordChapterClear(s,{win:true,chapter:'spleen'});assert.equal(nextChapter(s),'kidney');recordChapterClear(s,{win:true,chapter:'kidney'});assert.equal(nextChapter(s),null);s.chapterClears.liver=false;assert.equal(nextChapter(s),'liver');});
