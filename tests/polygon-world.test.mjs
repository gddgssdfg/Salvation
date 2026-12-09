import test from 'node:test';
import assert from 'node:assert/strict';
import {createPolygonWorld} from '../src/polygon-world.js';
import {LIVER_MAP} from '../src/data/liver-map.js';
test('肝境地图全部地板连通，各尺寸角色可达全部地标与精英点',()=>{
 const m=createPolygonWorld(LIVER_MAP),start=LIVER_MAP.landmarks[0];assert.equal(m.reachable(start,0).size,m.floor.length);
 for(const radius of [12,23,30]){const seen=m.reachable(start,radius);for(const point of [...LIVER_MAP.landmarks,...LIVER_MAP.spawnPoints,LIVER_MAP.bossArena])assert.ok(m.reaches(point,seen,radius),point.id);}
});
test('窄道格心连通不等于大体型可通行',()=>{
 const m=createPolygonWorld({world:{width:280,height:200,tile:20,cols:14,rows:10},outline:[[20,20],[100,20],[100,80],[180,80],[180,20],[260,20],[260,180],[180,180],[180,120],[100,120],[100,180],[20,180]]});
 const start={x:50,y:90},end={x:230,y:90};assert.ok(m.reaches(end,m.reachable(start,5),5));assert.equal(m.reaches(end,m.reachable(start,23),23),false);
 assert.equal(m.clearPath({x:50,y:50},{x:230,y:50},5),false);
});
test('越界与无效半径不可占用，独立世界不共享可变地板',()=>{
 const a=createPolygonWorld(LIVER_MAP),b=createPolygonWorld(LIVER_MAP);
 for(const [x,y,r] of [[-1,50,12],[1000,2080,-1],[NaN,2080,12],[3199,2799,12]])assert.equal(a.canOccupy(x,y,r),false);
 a.tiles.fill(0);assert.ok(b.canOccupy(1000,2080,12));assert.equal(a.canOccupy(1000,2080,12),false);
});
