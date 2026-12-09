import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
import {TRIAL_WAVES} from '../src/trial-waves.js';

for(const [chapter,wave] of Object.entries(TRIAL_WAVES)){
  test(chapter+' trial spawns a reachable opening and a one-time reinforcement',()=>{
    const probe=new Game(undefined,()=>.5,{chapter});
    for(const id of probe.landmarks.filter(l=>l.wave).map(l=>l.id)){
      const g=new Game(undefined,()=>.5,{chapter});
      const trial=g.landmarks.find(l=>l.id===id);
      Object.assign(g.player,{x:trial.x,y:trial.y});
      assert.ok(g.interact());
      assert.deepEqual(g.enemies.map(e=>e.kind),wave.opening);
      for(const enemy of g.enemies){
        assert.ok(g.chapter.canOccupy(enemy.x,enemy.y,enemy.radius));
        assert.ok(g.chapter.clearPath(trial,enemy,3));
        assert.ok(Math.hypot(trial.x-enemy.x,trial.y-enemy.y)<=255);
      }
      g.updateLandmarks(9);
      assert.deepEqual(g.enemies.map(e=>e.kind),[...wave.opening,...wave.reinforce]);
      Object.assign(g.player,{x:0,y:0});g.updateLandmarks(2);
      Object.assign(g.player,{x:trial.x,y:trial.y});g.updateLandmarks(9);
      assert.equal(g.events.filter(e=>e.type==='trialReinforce').length,1);
      g.updateLandmarks(1);
      assert.equal(g.secretsCompleted,1);
      assert.equal(g.phase,'upgrade');
    }
  });
}
test('tagged deaths speed up only the active trial and only while the player stays in it',()=>{
  const g=new Game(undefined,()=>.5,{chapter:'liver'});
  const trial=g.landmarks.find(l=>l.wave);
  Object.assign(g.player,{x:trial.x,y:trial.y});assert.ok(g.interact());
  g.updateLandmarks(5);
  const [first,second]=g.enemies;
  first.hp=0;
  const normal=g.spawn('cell');normal.hp=0;
  g.cleanDead();
  assert.equal(trial.progress,5.75);
  Object.assign(g.player,{x:0,y:0});
  second.hp=0;g.cleanDead();
  assert.equal(trial.progress,5.75);
});
