import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {storyFor} from '../src/presentation.js';
const liver=()=>new Game(emptySave(),()=>.5,{chapter:'liver'});
test('章节独立：地图、出生点、探索统计与默认肺境不串局',()=>{
 const a=new Game(),b=liver(),c=liver();assert.equal(a.chapter.id,'lung');assert.equal(b.chapter.id,'liver');assert.equal(b.player.y,2080);
 assert.equal(a.chapter.FLOOR.length,2069);assert.equal(b.chapter.FLOOR.length,2409);assert.notEqual(b.chapter.TILES,c.chapter.TILES);
 b.landmarks[1].completed=true;assert.equal(c.landmarks[1].completed,false);assert.equal(a.landmarks[1].completed,false);
 assert.equal(b.landmarks.filter(p=>p.kind==='encounter').length,3);
 assert.equal(b.finish(false).explored,Math.round(b.discovered.size/2409*100));assert.equal(b.lastResult.chapter,'liver');
});
test('每日固定肺境，未知章节安全回退',()=>{
 const g=new Game(emptySave(),()=>.5,{chapter:'liver',daily:{element:'wood',lucky:null}});assert.equal(g.chapter.id,'lung');
 assert.equal(new Game(emptySave(),()=>.5,{chapter:'missing'}).chapter.id,'lung');
});
test('肝境刷怪、冲刺、技能位移与泉水使用同一地图',()=>{
 const g=liver();for(const kind of ['cell','runner','tank','elite','boss']){const e=g.spawn(kind);assert.ok(g.chapter.canOccupy(e.x,e.y,e.radius));}
 const spring=g.landmarks.find(l=>l.kind==='spring');Object.assign(g.player,{x:spring.x,y:spring.y,hp:10});assert.equal(g.interact(),true);assert.equal(g.player.hp,55);
 g.player.invuln=100;assert.equal(g.skill(1),true);assert.ok(g.chapter.canOccupy(g.player.x,g.player.y,12));g.dash();for(let i=0;i<60;i++)g.update(.05,{left:true});assert.ok(g.chapter.canOccupy(g.player.x,g.player.y,12));
});
test('肝境时间轴只生成两精英和一个首领，暂停不推进，超时结算',()=>{
 const g=liver();g.player.invuln=1000;g.spawnClock=9999;
 for(const time of [75,180,300]){g.time=time-.01;g.update(.02);g.update(.02);}
 assert.equal(g.enemies.filter(e=>e.kind==='elite').length,2);assert.equal(g.enemies.filter(e=>e.kind==='boss').length,1);
 assert.equal(g.enemies.find(e=>e.kind==='boss').name,'肝积 · 青魇');
 const time=g.time;g.phase='paused';g.update(.05);assert.equal(g.time,time);g.phase='playing';g.time=419.99;g.update(.02);assert.equal(g.phase,'ended');assert.equal(g.lastResult.win,false);
});
test('肝境首领胜利仍只结算一次；过场使用对应章节',()=>{
 const g=liver();g.spawn('boss').hp=0;g.cleanDead();assert.equal(g.lastResult.win,true);assert.equal(g.lastResult.chapter,'liver');const result=structuredClone(g.lastResult);g.cleanDead();assert.deepEqual(g.finish(false),result);
 assert.match(storyFor('return',result)[0].title,/青魇/);assert.match(storyFor('departure',null,'liver')[0].text,/肝叶/);
});
