import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
import {WEAPONS} from '../src/weapons.js';
import {canOccupy,clearPath} from '../src/world.js';
const duration=30, dt=1/60, initialHp=100000;
function measure(weapon,scenario){
 const g=new Game(undefined,()=>.5,{weapon:weapon.id});g.spawnClock=999;g.player.invuln=999;
 const radius=scenario==='preferred'? (weapon.pattern==='orbit'?weapon.range:Math.min(weapon.range*.7,300)):80;
 const count=scenario==='ring'?8:1;
 for(let i=0;i<count;i++){
  const angle=i*Math.PI*2/count,e=g.spawn('tank');
  Object.assign(e,{x:g.player.x+Math.cos(angle)*radius,y:g.player.y+Math.sin(angle)*radius,speed:0,warmup:0,hp:initialHp,maxHp:initialHp});
  assert.ok(canOccupy(e.x,e.y,e.radius)&&clearPath(g.player,e),'target must be reachable');
 }
 for(let i=0;i<duration/dt;i++)g.update(dt);
 assert.equal(g.phase,'playing');assert.equal(g.enemies.length,count);
 const damage=g.enemies.reduce((sum,e)=>sum+initialHp-e.hp,0);
 return Math.round(damage/duration*100)/100;
}
const rows=WEAPONS.map(w=>{
 const results=['close','preferred','ring'].map(s=>{const value=measure(w,s);assert.equal(value,measure(w,s),'repeatability');return value;});
 const demand=w.skills.reduce((sum,s)=>sum+s.cost/s.cd,0);
 return {name:w.name,results,demand:demand.toFixed(2),q:(w.skills[0].cost/w.skills[0].cd).toFixed(2)};
});
console.log('# 六武器基准报告\n');
console.log('固定 60 FPS、30 秒、无局外成长/附魔/技能/升级，固定随机源。靶子为不移动、不会死亡的普通坦克敌人，玩家无敌；每组重复两次并校验一致。指标为实际模拟累计扣血 / 30 秒。\n');
console.log('| 武器 | 80距离单靶 DPS | 适配距离单靶 DPS | 80距离八靶总 DPS | Q灵力/秒 | 四技能理论灵力/秒 |');
console.log('|---|---:|---:|---:|---:|---:|');
for(const r of rows)console.log('| '+[r.name,...r.results,r.q,r.demand].join(' | ')+' |');
console.log('\n适配距离：环绕武器取自身轨道半径，其余取射程的70%（最多300）。群体为均匀环绕八靶；这会有利于环绕武器，不代表前方密集敌群。灵力需求为消耗/基础冷却之和，不计冷却升级、缺蓝等待或技能价值；基础恢复为3/秒。\n');
console.log('这是定位差异与回归检查的微型基准，不是通关率或完整平衡结论。未覆盖移动追击、躲避、精英/Boss、碰撞压力、不同构筑及玩家操作。不要据此将六武器DPS机械拉齐。');
