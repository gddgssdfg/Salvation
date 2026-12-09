import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {canOccupy} from '../src/world.js';
import {LUNG_EVENTS,pickEvents,pickOutcome,applyEncounterEffects,previewOutcome} from '../src/encounters.js';
const fresh=()=>new Game(emptySave(),()=>.5);
const enter=g=>{const p=g.landmarks.find(l=>l.kind==='encounter');Object.assign(g.player,{x:p.x,y:p.y});assert.equal(g.interact(),true);return p;};
test('全部事件可以抽取且无重复；固定随机源可复现',()=>{
 assert.equal(LUNG_EVENTS.length,24);assert.equal(new Set(pickEvents(()=>.5,99).map(e=>e.id)).size,24);
 assert.deepEqual(pickEvents(()=>.3),pickEvents(()=>.3));
});
test('概率边界及确定结果不消耗随机数',()=>{
 const outcomes=[{weight:60},{weight:25},{weight:15}];
 for(const [roll,index] of [[0,0],[.59999,0],[.6,1],[.84999,1],[.85,2],[.99999,2]])assert.equal(pickOutcome({outcomes},()=>roll),outcomes[index]);
 assert.equal(pickOutcome({outcomes:[outcomes[0]]},()=>{throw Error('unexpected RNG');}),outcomes[0]);
});
test('所有87个结果可预览且预览不修改玩家，结算与预览一致',()=>{
 const player=fresh().player;let count=0;
 for(const event of LUNG_EVENTS)for(const choice of event.choices)for(const outcome of choice.outcomes){
 const original=structuredClone(player),expected=previewOutcome(player,outcome);assert.deepEqual(player,original);
 const actual=structuredClone(player);assert.deepEqual(applyEncounterEffects(actual,outcome.effects),expected);
 for(const value of Object.values(actual))if(typeof value==='number')assert.ok(Number.isFinite(value));count++;
 }assert.equal(count,87);
});
test('资源上限、保命下限与满背包仍支付代价',()=>{
 const p=fresh().player;Object.assign(p,{hp:2,mp:1,betel:9});
 applyEncounterEffects(p,[{op:'give_item',item:'betel',value:2},{op:'lose_hp',value:30},{op:'lose_mp',value:20}]);
 assert.equal(p.betel,9);assert.equal(p.hp,1);assert.equal(p.mp,0);
 applyEncounterEffects(p,[{op:'restore_hp',value:999},{op:'restore_mp',value:999}]);assert.equal(p.hp,p.maxHp);assert.equal(p.mp,p.maxMp);
});
test('负面属性有明确下限；技能加算与攻速乘算',()=>{
 const p=fresh().player;
 for(const [stat,min] of Object.entries({damage:1,speed:80,armor:-5,regen:.5,magnet:40,skillPower:.25})){
 applyEncounterEffects(p,[{op:'add_stat',stat,value:-999}]);assert.equal(p[stat],min);
 }
 p.skillPower=1.2;p.orbitSpeed=2;
 applyEncounterEffects(p,[{op:'add_stat',stat:'skillPower',value:.1},{op:'add_stat',stat:'attackSpeedPct',value:.1}]);
 assert.ok(Math.abs(p.skillPower-1.3)<1e-10);assert.equal(p.orbitSpeed,2.2);
});
test('三个奇遇落点可行走且与其他地标分开',()=>{
 const g=fresh(),points=g.landmarks.filter(l=>l.kind==='encounter');assert.equal(points.length,3);
 assert.equal(new Set(points.map(p=>p.event.id)).size,3);
 for(const p of points){assert.ok(canOccupy(p.x,p.y,20));for(const other of g.landmarks)if(other!==p)assert.ok(Math.hypot(p.x-other.x,p.y-other.y)>160);}
});
test('选择与结果页暂停战斗，非法选择无效，离开也消耗事件且不可重复领取',()=>{
 const g=fresh(),meta=structuredClone(g.meta),point=enter(g);
 const before=structuredClone(g.player);assert.equal(g.chooseEncounter('invalid'),false);assert.equal(point.completed,false);
 g.update(.05,{right:true});assert.deepEqual(g.player,before);assert.equal(g.time,0);
 assert.equal(g.dash(),false);assert.equal(g.useItem('smoke'),false);assert.equal(g.closeEncounter(),false);
 assert.equal(g.chooseEncounter('leave'),true);assert.equal(g.phase,'encounterResult');assert.equal(point.completed,true);
 assert.equal(g.chooseEncounter('leave'),false);g.update(.05,{right:true});assert.deepEqual(g.player,before);assert.equal(g.time,0);
 assert.equal(g.encounterHistory.length,1);assert.equal(g.closeEncounter(),true);assert.equal(g.phase,'playing');assert.equal(g.interact(),false);
 assert.deepEqual(g.meta,meta);assert.equal(g.xp,0);assert.equal(fresh().encounterHistory.length,0);
});
test('其他奖励弹窗或结束后不能进入和领取奇遇',()=>{
 for(const phase of ['upgrade','medicine','ended']){const g=fresh(),p=g.landmarks.find(l=>l.kind==='encounter');Object.assign(g.player,{x:p.x,y:p.y});g.phase=phase;assert.equal(g.interact(),false);assert.equal(g.chooseEncounter('leave'),false);}
 const g=fresh();enter(g);g.finish(false);assert.equal(g.chooseEncounter('leave'),false);assert.equal(g.encounterHistory.length,0);
});
