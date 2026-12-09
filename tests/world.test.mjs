import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, VIEW, FLOOR, SPAWN, LANDMARKS, canOccupy, moveActor, clearPath, createFlow, flowTarget, spawnPosition, cameraTarget, followCamera, tileAt } from '../src/world.js';
import { Game } from '../src/core.js';
const seeded = (n = 137) => () => { n=(n*1664525+1013904223)>>>0;return n/4294967296; };
test('every lung floor tile and landmark is connected through the bronchi',()=>{
  const flow=createFlow(SPAWN);
  assert.ok(WORLD.width>VIEW.width*3 && WORLD.height>VIEW.height*4);
  assert.equal(FLOOR.filter(p=>flow[p.index]>=0).length,FLOOR.length);
  for(const point of LANDMARKS){assert.ok(canOccupy(point.x,point.y,20),point.name);assert.ok(flow[tileAt(point.x,point.y)]>=0);}
  assert.equal(canOccupy(1600,2000),false,'the space between the lung lobes is not floor');
});
test('walking and a large dash cannot tunnel through lung boundaries',()=>{
  const actor={...SPAWN};moveActor(actor,1600,0,12);
  assert.ok(actor.x<1500);assert.ok(canOccupy(actor.x,actor.y,12));
  const y=actor.y;moveActor(actor,500,-140,12);assert.ok(actor.y<y);assert.ok(canOccupy(actor.x,actor.y,12),'slides along the edge');
  assert.equal(clearPath(SPAWN,{x:2380,y:2110},12),false,'cross-lobe shortcut is blocked');
});
test('enemy follows the connected path from right lung to left lung',()=>{
  const actor={x:2380,y:2110,radius:14},flow=createFlow(SPAWN);
  for(let i=0;i<4500 && Math.hypot(actor.x-SPAWN.x,actor.y-SPAWN.y)>35;i++){
    const target=flowTarget(actor,SPAWN,flow),d=Math.max(1,Math.hypot(target.x-actor.x,target.y-actor.y));
    moveActor(actor,(target.x-actor.x)/d*5,(target.y-actor.y)/d*5,14);
    assert.ok(canOccupy(actor.x,actor.y,14));
  }
  assert.ok(Math.hypot(actor.x-SPAWN.x,actor.y-SPAWN.y)<35,JSON.stringify(actor));
});
test('spawn placement remains on floor and away from player at edges and passage',()=>{
  const rng=seeded();
  for(const player of [SPAWN,{x:1600,y:400},{x:2380,y:2110},{x:470,y:1900}])for(let i=0;i<50;i++){
    const p=spawnPosition(player,rng,28);assert.ok(canOccupy(p.x,p.y,28));assert.ok(Math.hypot(p.x-player.x,p.y-player.y)>=300);
  }
});
test('camera is world-space, converges on player and clamps to world bounds',()=>{
  const camera={x:0,y:0};followCamera(camera,SPAWN,1/60,true);
  assert.equal(SPAWN.x-camera.x,VIEW.width/2);assert.equal(SPAWN.y-camera.y,VIEW.height/2);
  const player={x:SPAWN.x+250,y:SPAWN.y-100};for(let i=0;i<120;i++)followCamera(camera,player,1/60);
  assert.ok(Math.abs(player.x-camera.x-VIEW.width/2)<.01);
  assert.deepEqual(cameraTarget({x:0,y:0}),{x:0,y:0});assert.deepEqual(cameraTarget({x:WORLD.width,y:WORLD.height}),{x:WORLD.width-VIEW.width,y:WORLD.height-VIEW.height});
});
test('spring has one use and exploration persists after leaving an area',()=>{
  const g=new Game(),spring=g.landmarks.find(l=>l.kind==='spring'),seen=g.discovered.size;
  g.player.x=spring.x;g.player.y=spring.y;g.player.hp=10;g.player.mp=0;g.updateExploration();
  assert.ok(g.discovered.size>seen);assert.equal(g.interact(),true);assert.equal(g.player.hp,55);assert.equal(g.player.mp,35);assert.equal(g.interact(),false);
  g.player.x=SPAWN.x;g.player.y=SPAWN.y;g.updateExploration();assert.ok(g.discovered.size>seen);
});
test('trial progresses inside, decays outside, completes once and rewards growth',()=>{
  const g=new Game(undefined,seeded()),trial=g.landmarks.find(l=>l.kind==='trial');
  g.player.x=trial.x;g.player.y=trial.y;g.player.invuln=999;g.spawnClock=999;assert.equal(g.interact(),true);
  g.enemies=[];for(let i=0;i<600;i++)g.update(1/60);assert.ok(trial.progress>9.9);
  g.player.x=SPAWN.x;g.player.y=SPAWN.y;for(let i=0;i<120;i++)g.update(1/60);assert.ok(trial.progress<9.1);
  g.player.x=trial.x;g.player.y=trial.y;for(let i=0;i<600;i++)g.update(1/60);
  assert.equal(trial.completed,true);assert.equal(g.secretsCompleted,1);assert.equal(g.phase,'upgrade');assert.equal(g.interact(),false);
  assert.equal(g.finish(false).reward,2);
});
