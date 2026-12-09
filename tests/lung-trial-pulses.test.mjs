import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';

function start(roll=.5,options={},save=emptySave()){
  const game=new Game(save,()=>roll,options);
  const trial=game.landmarks.find(l=>l.id==='trial-east');
  game.spawnClock=999;
  move(game,trial);
  assert.ok(game.interact());
  return {game,trial};
}
function move(game,p){Object.assign(game.player,{x:p.x,y:p.y});}
test('all six routes have distinct reachable spots within the right lung trial',()=>{
  const orders=new Set();
  for(let i=0;i<6;i++){
    const {game,trial}=start((i+.5)/6);
    orders.add(JSON.stringify(trial.pulseSpots));
    assert.equal(new Set(trial.pulseSpots.map(p=>p.x+','+p.y)).size,3);
    for(const p of trial.pulseSpots){
      assert.ok(game.chapter.canOccupy(p.x,p.y,12));
      assert.ok(game.chapter.clearPath(trial,p,12));
      assert.ok(Math.hypot(p.x-trial.x,p.y-trial.y)+20<trial.radius);
    }
  }
  assert.equal(orders.size,6);
});
test('only the lit point advances the trial and each point pays once',()=>{
  const {game,trial}=start();
  move(game,trial.pulseSpots[2]);game.update(.05);assert.equal(trial.pulsesLit,0);
  for(const [i,p] of trial.pulseSpots.entries()){
    move(game,p);const before=trial.progress;
    game.update(.05);assert.equal(trial.pulsesLit,i+1);
    assert.ok(Math.abs(trial.progress-before-2.55)<1e-8);
    game.update(.05);assert.equal(trial.pulsesLit,i+1);
  }
  assert.equal(game.events.filter(e=>e.type==='trialPulse').length,3);
  game.updateLandmarks(10.5);
  assert.equal(game.secretsCompleted,1);assert.equal(game.phase,'upgrade');
  game.updateLandmarks(20);assert.equal(game.secretsCompleted,1);
});
test('stationary finish and daily trial keep their original durations',()=>{
  for(const options of [{},{daily:{element:'earth',lucky:null}}]){
    const {game,trial}=start(.5,options);
    if(options.daily)assert.equal(trial.pulseSpots,undefined);
    game.updateLandmarks(17);assert.ok(!trial.completed);
    game.updateLandmarks(1);assert.ok(trial.completed);
    assert.equal(game.events.some(e=>e.type==='trialPulse'),false);
  }
});
test('pulse caps at remaining time and still grants the first ward bonus only once',()=>{
  const save=emptySave();save.completedCycles=1;save.talents.insight=true;
  const {game,trial}=start(.5,{style:'ward'},save);
  game.updateLandmarks(10);
  move(game,trial.pulseSpots[0]);game.update(.05);
  assert.equal(trial.progress,11);
  assert.equal(game.pendingUpgrades,1);
  assert.ok(Math.abs(game.events.find(e=>e.type==='trialPulse').bonus-.95)<1e-8);
  assert.equal(game.events.filter(e=>e.type==='trialComplete').length,1);
});
