import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
test('肺境提前迎战受时间和秘境限制，重复交互及原定时间均不重复生成首领',()=>{
 const g=new Game();const t=g.landmarks.find(l=>l.kind==='trial');Object.assign(g.player,{x:t.x,y:t.y});t.completed=true;
 g.time=144;assert.equal(g.interact(),false);g.time=150;assert.equal(g.interact(),true);assert.equal(g.interact(),false);
 g.time=270;g.update(.01);assert.equal(g.enemies.filter(e=>e.kind==='boss').length,1);
});
test('其他章节和每日肺境不开放提前迎战',()=>{for(const chapter of ['liver','heart','lung']){const g=new Game(undefined,()=>.5,{chapter});g.time=150;if(chapter==='lung')g.daily={};assert.equal(g.canChallengeEarly(),false);}});

// Advance through the same trial-completion and boss-spawn paths used in a normal run.
function finishTrial(g,trial){
  Object.assign(g.player,{x:trial.x,y:trial.y});
  assert.ok(g.interact());
  for(let i=0;i<18;i++)g.updateLandmarks(1);
  assert.ok(trial.completed);
  assert.ok(g.choose(g.choices[0].id));
}
function castPulse(g){
  const boss=g.enemies.find(e=>e.kind==='boss');
  Object.assign(boss,{pulse:0,warmup:0,speed:0});
  g.player.invuln=999;
  g.update(.01);
  const warning=g.effects.find(e=>e.type==='danger'&&e.ownerId===boss.id);
  assert.ok(warning);
  return warning;
}
test('left, right and both lung trials change the actual first boss telegraph',()=>{
  for(const [ids,radius,life] of [
    [[],112,1.3],[['trial-west'],88,1.3],
    [['trial-east'],112,1.9],[['trial-west','trial-east'],88,1.9]
  ]){
    const g=new Game(undefined,()=>.5);
    g.spawnClock=999;
    for(const id of ids)finishTrial(g,g.landmarks.find(l=>l.id===id));
    g.enemies=[];
    g.time=270;
    g.update(.01);
    const mark=castPulse(g);
    assert.equal(mark.radius,radius);
    assert.ok(Math.abs(mark.maxLife-life)<1e-8);
  }
});
test('early challenge locks the completed trial effects at arrival',()=>{
  const g=new Game(undefined,()=>.5);
  g.spawnClock=999;
  const west=g.landmarks.find(l=>l.id==='trial-west'),east=g.landmarks.find(l=>l.id==='trial-east');
  finishTrial(g,west);
  g.time=150;
  assert.ok(g.interact());
  finishTrial(g,east);
  const mark=castPulse(g);
  assert.equal(mark.radius,88);
  assert.equal(mark.maxLife,1.3);
});
test('daily lung trial completion does not change the timed boss telegraph',()=>{
  const g=new Game(undefined,()=>.5,{daily:{element:'earth',lucky:null}});
  g.spawnClock=999;
  for(const trial of g.landmarks.filter(l=>l.kind==='trial'))finishTrial(g,trial);
  g.time=270;
  g.update(.01);
  const mark=castPulse(g);
  assert.equal(mark.radius,112);
  assert.equal(mark.maxLife,1.3);
});
