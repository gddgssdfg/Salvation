import {KIDNEY_MAP} from './data/kidney-map.js';
import {KIDNEY_EXTRA_EVENTS} from './data/kidney-extra-events.js';
import {KIDNEY_EVENTS} from './data/kidney-events.js';
import {SPLEEN_MAP} from './data/spleen-map.js';
import {SPLEEN_EVENTS} from './data/spleen-events.js';
import {HEART_EVENTS} from './data/heart-events.js';
import {HEART_MAP} from './data/heart-map.js';
import {LUNG_EVENTS} from './data/lung-events.js';
import {LIVER_EVENTS} from './data/liver-events.js';
import * as lung from './world.js';
import {createWorldRuntime} from './world-runtime.js';
import {createPolygonWorld} from './polygon-world.js';
import {LIVER_MAP} from './data/liver-map.js';
export function createChapter(id='lung'){
 if (id === 'kidney') {
   const {world,tiles,floor} = createPolygonWorld(KIDNEY_MAP);
   const sites = KIDNEY_MAP.landmarks;
   return {
     ...createWorldRuntime({WORLD:world,TILES:tiles,FLOOR:floor}),
     id, title:'第五境 · 双渊归潮', bossName:'肾魇 · 归潮',
     TIMING:{elites:[75,180],boss:300,end:420}, SPAWN:{x:1500,y:1500},
     LANDMARKS:sites.filter(p=>p.kind!=='event').map(p=>({...p})), BRANCHES:[],
     encounterPool:[...KIDNEY_EVENTS,...KIDNEY_EXTRA_EVENTS], encounterSites:sites.filter(p=>p.kind==='event').map(p=>[p.x,p.y]),
     regionName:p=>Math.hypot(p.x-2200,p.y-1350)<=300?'肾渊深庭':p.x<1300?'左肾 · 静息野':p.x>1790?'右肾 · 动息野':'肾门 · 束脉道'
   };
 }
 if (id === 'spleen') {
   const {world,tiles,floor} = createPolygonWorld(SPLEEN_MAP);
   const sites = SPLEEN_MAP.landmarks;
   return {
     ...createWorldRuntime({WORLD:world,TILES:tiles,FLOOR:floor}),
     id, title:'第四境 · 脾渊深庭', bossName:'脾积 · 沉砾',
     TIMING:{elites:[75,180],boss:300,end:420}, SPAWN:{x:900,y:2000},
     LANDMARKS:sites.filter(p=>p.kind!=='event').map(p=>({...p})), BRANCHES:[],
     encounterPool:SPLEEN_EVENTS, encounterSites:sites.filter(p=>p.kind==='event').map(p=>[p.x,p.y]),
     regionName:p=>Math.hypot(p.x-2150,p.y-1050)<300?'脾渊深庭':p.y>1800?'脾门 · 回息廊':p.x<1200?'脾门 · 束脉道':p.y<1450?'上弧 · 静息野':'下弧 · 动息野'
   };
 }
 if(id==='heart'){const geometry=createPolygonWorld(HEART_MAP);return {...createWorldRuntime({WORLD:geometry.world,TILES:geometry.tiles,FLOOR:geometry.floor}),id:'heart',title:'第三境 · 心室赤律',bossName:'心魇 · 赤律',TIMING:{elites:[75,180],boss:300,end:420},SPAWN:{x:1400,y:2050},LANDMARKS:HEART_MAP.landmarks.filter(p=>p.kind!=='event').map(p=>({...p})),BRANCHES:[],encounterPool:HEART_EVENTS,encounterSites:HEART_MAP.landmarks.filter(p=>p.kind==='event').map(p=>[p.x,p.y]),regionName:p=>p.y>1700?'心境 · 心尖回廊':p.x<1600?'心境 · 左心室':'心境 · 右心室'};}
 if(id!=='liver')return {...lung,id:'lung',title:'第一境 · 肺腑迷障',bossName:'肺魇',encounterPool:LUNG_EVENTS,encounterSites:[[820,1980],[1080,1320],[2300,1840]]};
 const geometry=createPolygonWorld(LIVER_MAP);
 return {...createWorldRuntime({WORLD:geometry.world,TILES:geometry.tiles,FLOOR:geometry.floor}),id:'liver',title:'第二境 · 青魇肝叶',bossName:'肝积 · 青魇',
 TIMING:{elites:[75,180],boss:300,end:420},SPAWN:{x:1000,y:2080},
 LANDMARKS:LIVER_MAP.landmarks.filter(p=>p.kind!=='event').map(p=>({...p})),BRANCHES:[],encounterPool:LIVER_EVENTS,encounterSites:LIVER_MAP.landmarks.filter(p=>p.kind==='event').map(p=>[p.x,p.y]),
 regionName:p=>p.y>1720?'肝境 · 下叶回息廊':p.y>1480?'肝境 · 束脉道':'肝境 · 上叶疏木野'};
}
