import assert from 'node:assert/strict';
import {LIVER_MAP} from '../src/data/liver-map.js';
import {createPolygonWorld} from '../src/polygon-world.js';
const map=createPolygonWorld(LIVER_MAP),start=LIVER_MAP.landmarks.find(p=>p.kind==='entrance');
const targets=[...LIVER_MAP.landmarks,...LIVER_MAP.spawnPoints,LIVER_MAP.bossArena];
const results=[];
for(const radius of [12,23,30]){const seen=map.reachable(start,radius);const unreachable=targets.filter(p=>!map.reaches(p,seen,radius)).map(p=>p.id);results.push({radius,reachableTiles:seen.size,totalFloorTiles:map.floor.length,unreachable});assert.deepEqual(unreachable,[]);}
// Every rasterized floor tile must belong to the same point-sized component.
assert.equal(map.reachable(start,0).size,map.floor.length);
const arena=LIVER_MAP.bossArena;
for(let i=0;i<360;i++){const angle=i*Math.PI/180;assert.ok(map.canOccupy(arena.x+Math.cos(angle)*arena.radius,arena.y+Math.sin(angle)*arena.radius,30),'Boss arena perimeter lacks clearance');}
console.log(JSON.stringify({status:'pass',results,bossPerimeterSamples:360},null,2));
