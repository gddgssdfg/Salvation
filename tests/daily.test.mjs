import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyRules, seededRandom, shanghaiDate } from '../src/daily.js';
import { calculateBazi } from '../bazi-service.mjs';
import { Game, emptySave } from '../src/core.js';
import { canOccupy } from '../src/world.js';

test('daily boundary follows Shanghai midnight regardless of host timezone',()=>{
  assert.equal(shanghaiDate(new Date('2026-10-29T15:59:59Z')),'2026-10-29');
  assert.equal(shanghaiDate(new Date('2026-10-29T16:00:00Z')),'2026-10-30');
});
test('same seed repeats sequence; following day changes it',()=>{
  const sample=seed=>{const rng=seededRandom(seed);return Array.from({length:20},rng);};
  assert.deepEqual(sample('2026-10-30'),sample('2026-10-30'));
  assert.notDeepEqual(sample('2026-10-30'),sample('2026-10-31'));
});
test('real BaziCore runs original regressions and date-only almanac',async()=>{
  assert.deepEqual(await calculateBazi({selfTest:true}),{calendar:'OK',fortune:'OK'});
  const data=await calculateBazi({date:'2026-10-30'}),rules=dailyRules(data);
  assert.equal(data.today.dateText,'2026-10-30');assert.equal(data.chart,null);
  assert.equal(rules.mode,'shared');assert.ok(rules.element);assert.ok(Number.isFinite(rules.danger));
});
test('optional synthetic birth input produces real chart and rejects impossible date',async()=>{
  const data=await calculateBazi({date:'2026-10-30',profile:{year:2000,month:1,day:1,hour:12,gender:1}});
  assert.equal(data.chart.hasTime,true);assert.equal(dailyRules(data).mode,'personal');
  await assert.rejects(calculateBazi({date:'2026-10-30',profile:{year:2000,month:2,day:31}}));
});
test('daily applies bonuses, directional spawns stay valid, lucky trial pays once',()=>{
  const rules=dailyRules({source:'fixture',today:{dateText:'2026-10-30',dayWuXing:'水',sha:'北',caiPositionDesc:'东北'}});
  const make=()=>new Game(emptySave(),seededRandom(rules.seed),{daily:rules});
  const a=make(),b=make();assert.equal(a.player.regen,3.8);
  for(let i=0;i<30;i++){const e=a.spawn(),other=b.spawn();assert.equal(e.x,other.x);assert.equal(e.y,other.y);assert.ok(canOccupy(e.x,e.y,e.radius));assert.ok(Math.hypot(e.x-a.player.x,e.y-a.player.y)>300);}
  const trial=a.landmarks.find(p=>p.dailyLucky);assert.ok(trial);
  a.player.x=trial.x;a.player.y=trial.y;a.enemies=[];a.interact();
  a.player.invuln=100;for(let i=0;i<400 && !trial.completed;i++){a.update(.05,{});while(a.phase==='upgrade')a.choose(a.choices[0].id);}
  assert.equal(trial.completed,true);assert.equal(a.dailyReward,2);
  assert.equal(a.finish(false).daily.date,rules.date);
  assert.equal(a.finish(false).reward,a.lastResult.reward);
});
