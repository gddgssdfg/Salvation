import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {mapName,trackPoint,currentRoute} from '../src/map-route.js';
import {previewOutcome} from '../src/encounters.js';
import {seededRandom} from '../src/daily.js';

test('肾境奇遇回访保留选项，回访时才抽结果，付费按当前余额判定',()=>{
  const g=new Game(emptySave(),()=>.5,{chapter:'kidney'});
  const l=g.landmarks.find(p=>p.event?.id==='kidney_extra_02');
  assert.ok(l);
  Object.assign(g.player,{x:l.x,y:l.y,mp:1});
  assert.ok(g.interact());
  const original=l.event;
  const before=structuredClone(g.player);
  g.rng=()=>{throw Error('回访或确定结果无需随机数');};
  assert.equal(g.chooseEncounter('calibrate'),false);
  assert.ok(g.deferEncounter());
  assert.deepEqual(g.player,before);
  assert.equal(g.encounterHistory.length,0);
  assert.match(mapName(g,l),/待回访/);
  trackPoint(g,l.id);
  assert.ok(currentRoute(g));
  g.player.mp=10;
  assert.ok(g.interact());
  assert.equal(g.activeEncounter.event,original);
  assert.ok(g.chooseEncounter('calibrate'));
  assert.equal(g.player.mp,0);
  assert.equal(g.player.armor,before.armor+1);
  assert.equal(g.deferEncounter(),false);
  assert.equal(currentRoute(g),null);
  assert.ok(g.closeEncounter());
  assert.equal(g.interact(),false);
});

test('真实三处地标覆盖十一种事件，新事件所有分支预览与结算一致',()=>{
 const seen=new Set();
 for(let i=0;i<100 && seen.size<11;i++){
   const g=new Game(emptySave(),seededRandom('revisit-'+i),{chapter:'kidney'});
   const sites=g.landmarks.filter(l=>l.kind==='encounter');
   assert.equal(new Set(sites.map(l=>l.event.id)).size,3);
   for(const l of sites){
     const ev=l.event;
     if(seen.has(ev.id)) continue;
     seen.add(ev.id);
     if(!ev.id.startsWith('kidney_extra_'))continue;
     for(const c of ev.choices){
       let start=0;
       for(const o of c.outcomes){
         const run=new Game(emptySave(),seededRandom('revisit-'+i),{chapter:'kidney'});
         Object.assign(run.player,{x:l.x,y:l.y,hp:35,mp:20});
         assert.ok(run.interact());
         assert.equal(run.activeEncounter.event.id,ev.id);
         const expected=previewOutcome(run.player,o);
         run.rng=()=>(start+o.weight/2)/100;
         assert.ok(run.chooseEncounter(c.id));
         assert.equal(run.encounterResult.text,o.text);
         assert.deepEqual(run.encounterResult.changes,expected);
         start+=o.weight;
       }
     }
   }
 }
 assert.equal(seen.size,11);
});

test('奖池开盘后仍须作出选择，不能标为普通奇遇回访',()=>{
 const g=new Game();
 const altar=g.landmarks.find(l=>l.event?.id==='pulse_machine');
 g.time=90;
 Object.assign(g.player,{x:altar.x,y:altar.y});
 assert.ok(g.interact());
 assert.equal(g.deferEncounter(),false);
 assert.ok(g.chooseEncounter('safe'));
});
