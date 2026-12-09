import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game,emptySave} from '../src/core.js';
import {LIVER_EVENTS} from '../src/data/liver-events.js';
import {pickOutcome,applyEncounterEffects,previewOutcome} from '../src/encounters.js';
const cases=JSON.parse(fs.readFileSync(new URL('./fixtures/liver-event-cases.json',import.meta.url),'utf8')).cases;
for(const c of cases)test(c.id+' 主引擎核对：'+c.note,()=>{
 const event=LIVER_EVENTS.find(e=>e.id===c.eventId),choice=event.choices.find(o=>o.id===c.choiceId);
 const outcome=pickOutcome(choice,()=>c.randomRoll??0);assert.equal(choice.outcomes.indexOf(outcome),c.expectedOutcomeIndex);
 const p=structuredClone(c.player),before=structuredClone(p);const preview=previewOutcome(p,outcome);assert.deepEqual(p,before);
 assert.deepEqual(applyEncounterEffects(p,outcome.effects),preview);
 for(const [key,value] of Object.entries(c.expected))assert.ok(Math.abs(p[key]-value)<1e-9,key+': '+p[key]+' expected '+value);
});
test('肝境三个奇遇不混入肺境，落点合法，真实交互每处只结算一次',()=>{
 const g=new Game(emptySave(),()=>.5,{chapter:'liver'}),meta=structuredClone(g.meta),points=g.landmarks.filter(l=>l.kind==='encounter');
 assert.equal(points.length,3);assert.equal(new Set(points.map(p=>p.event.id)).size,3);
 for(const p of points){assert.match(p.event.id,/^liver_event_/);assert.ok(g.chapter.canOccupy(p.x,p.y,20));
 for(const other of g.landmarks)if(other!==p)assert.ok(Math.hypot(p.x-other.x,p.y-other.y)>160);
 Object.assign(g.player,{x:p.x,y:p.y});assert.equal(g.interact(),true);const choice=p.event.choices.find(c=>c.id!=='leave');assert.equal(g.chooseEncounter(choice.id),true);assert.equal(g.chooseEncounter(choice.id),false);assert.equal(g.closeEncounter(),true);assert.equal(g.interact(),false);
 }assert.equal(g.encounterHistory.length,3);assert.deepEqual(g.meta,meta);
 const lung=new Game(emptySave(),()=>.5);assert.ok(lung.landmarks.filter(l=>l.kind==='encounter').every(l=>l.event.id.startsWith('lung_event_')));
});
