import test from 'node:test';import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';import {bossAttackContains} from '../src/liver-boss.js';import {LIVER_BOSS} from '../src/data/liver-boss.js';
const step=(g,n)=>{for(let i=0;i<n;i++)g.update(.05);};
function setup(){const g=new Game(emptySave(),()=>.5,{chapter:'liver'});g.spawnClock=999;Object.assign(g.player,{x:2200,y:800});g.updateExploration();const e=g.spawn('boss');Object.assign(e,{x:1900,y:800,warmup:0,speed:0});return {g,e};}
test('穿刺先追踪后锁定，预警前不伤害，命中仅一次',()=>{
 const {g,e}=setup();g.update(.05);assert.equal(e.maxHp,3200);assert.equal(e.bossCast.move.shape,'line');step(g,5);g.player.y=820;step(g,6);const a=e.bossCast.angle;assert.ok(a>0);assert.equal(e.bossCast.locked,true);g.player.y=800;step(g,4);assert.equal(e.bossCast.angle,a);assert.equal(g.player.hp,100);step(g,10);assert.equal(g.player.hp,76);step(g,5);assert.equal(g.player.hp,76);
});
test('环爆内圈安全与全宽直线边界',()=>{
 const ring={x:0,y:0,move:LIVER_BOSS.moves[1]},line={x:0,y:0,angle:0,move:LIVER_BOSS.moves[0]};
 assert.equal(bossAttackContains(ring,{x:99,y:0}),false);assert.equal(bossAttackContains(ring,{x:100,y:0}),true);assert.equal(bossAttackContains(ring,{x:301,y:0}),false);
 assert.equal(bossAttackContains(line,{x:200,y:35}),true);assert.equal(bossAttackContains(line,{x:200,y:36}),false);assert.equal(bossAttackContains(line,{x:-1,y:0}),false);
 const {g,e}=setup();e.bossNext=1;g.player.x=1980;g.update(.05);const center=e.bossCast.x;step(g,25);assert.equal(e.bossCast.x,center);assert.equal(g.player.hp,100);
});
test('半血取消旧招式并清所属藤区，切换保护与暂停',()=>{
 const {g,e}=setup();g.update(.05);e.hp=1600;g.hazards.push({ownerId:e.id,remaining:5,warning:1,x:2200,y:800,radius:70});g.update(.05);assert.equal(e.bossPhase,2);assert.equal(e.bossCast,null);assert.equal(g.hazards.length,0);assert.equal(e.bossTransition,1.4);
 g.hit(e,100);assert.equal(e.hp,1600);g.phase='paused';step(g,40);assert.equal(e.bossTransition,1.4);g.phase='playing';step(g,29);assert.equal(e.bossTransition,0);g.hit(e,100);assert.ok(e.hp<1600);
});
test('死亡预警不再伤害，肺境仍用原攻击',()=>{
 const {g,e}=setup();g.update(.05);e.hp=0;step(g,30);assert.equal(g.lastResult.win,true);assert.equal(g.player.hp,100);
 const a=new Game();a.spawnClock=999;const b=a.spawn('boss');b.warmup=0;b.pulse=0;a.update(.05);assert.equal(b.bossCast,undefined);assert.ok(a.effects.some(f=>f.type==='danger'));
});
test('二阶段招式冷却缩短且交替选择',()=>{
 const {g,e}=setup();e.bossPhase=2;g.player.invuln=100;g.update(.05);step(g,28);assert.ok(e.bossCooldowns[0]>4&&e.bossCooldowns[0]<=4.55);step(g,20);assert.equal(e.bossCast.move.shape,'ring');
});
