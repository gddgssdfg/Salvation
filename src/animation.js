export const HERO_GRID={columns:4,rows:5};
export function heroFrame(player,time,deathElapsed=0){
 const frame=(elapsed,fps)=>Math.min(3,Math.max(0,Math.floor(elapsed*fps)));
 if(player.hp<=0)return {row:4,column:frame(deathElapsed,5)};
 if(player.hurtFlash>0)return {row:3,column:frame(.25-player.hurtFlash,16)};
 if(player.attackTime>0)return {row:2,column:frame(.4-player.attackTime,10)};
 if(player.moving)return {row:1,column:Math.floor((player.motionClock||0)*10)%4};
 return {row:0,column:Math.floor(Math.max(0,time)*3)%4};
}

// Measured transparent gutters from the generated 1254px atlas, not an assumed uniform grid.
const rowCuts=[0,278,540,792,1036,1254],anchors=[182,161,152,142];
const feet=[[273,274,273,273],[535,535,535,535],[787,782,785,785],[1020,1025,1022,1021],[1239,1233,1224,1218]];
export function heroCrop(row,column){return {x:column*313,y:rowCuts[row],width:313,height:rowCuts[row+1]-rowCuts[row],anchorX:anchors[column],anchorY:feet[row][column]-rowCuts[row]};}

export function cellFrame(enemy,time){
 if(enemy.deathLife!==undefined)return {row:2,column:Math.min(3,Math.max(0,Math.floor((.6-enemy.deathLife)/.15)))};
 if(enemy.recoil>0)return {row:1,column:Math.min(3,Math.max(0,Math.floor((.24-enemy.recoil)/.06)))};
 return {row:0,column:Math.floor(Math.max(0,time)*7+(enemy.id||0))%4};
}

export function cellCrop(row,column){
 const edges=[0,362,740,1086,1448];return {x:edges[column],y:row*362,width:edges[column+1]-edges[column],height:362,anchorX:[190,188,165,174][column],anchorY:340};
}

// Visual offsets only: never feed these values into collision or attack geometry.
export function enemyPose(enemy,time){
 const recoil=Math.max(0,Math.min(1,(enemy.recoil||0)/.24));
 const casting=Boolean(enemy.chargeCast||enemy.eliteCast||enemy.bossCast||enemy.sequenceFrame);
 const weight=enemy.kind==='boss'?.35:enemy.kind==='elite'?.55:1;
 return {bob:casting?0:Math.sin(time*6+(enemy.id||0))*1.5*weight,tilt:recoil*.12*weight};
}

export function spawnVisualProgress(enemy){
 const duration=enemy.warmupDuration>0?enemy.warmupDuration:1.1;
 return Math.max(0,Math.min(1,1-enemy.warmup/duration));
}
