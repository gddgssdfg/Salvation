export function updateLiverElite(g,e,dt){
 if(!e.waterElite)return false;
 e.sweepCooldown=Math.max(0,(e.sweepCooldown||0)-dt);
 const c=e.eliteCast;
 if(c){const previous=c.age;c.age+=dt;
 if(!c.locked){c.angle=Math.atan2(g.player.y-c.y,g.player.x-c.x);if(c.age>=.5)c.locked=true;}
 const dx=g.player.x-c.x,dy=g.player.y-c.y,d=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(angle-c.angle),Math.cos(angle-c.angle));
 if(c.age>=.9&&previous<1.25&&!c.hit&&d<=320&&Math.abs(diff)<=35*Math.PI/180&&g.chapter.clearPath(c,g.player,3)){c.hit=true;g.hurt(16,'浊水横扫');}
 if(previous<1.25&&c.age>=1.25)e.sweepCooldown=5.5;
 if(c.age>=2)e.eliteCast=null;return true;
 }
 if(e.sweepCooldown===0&&Math.hypot(e.x-g.player.x,e.y-g.player.y)<=360&&g.chapter.clearPath(e,g.player,3)){
 g.emit('enemyWarning',{kind:'sweep'});e.eliteCast={x:e.x,y:e.y,angle:Math.atan2(g.player.y-e.y,g.player.x-e.x),age:0,locked:false,hit:false};return true;}
 return false;
}

export function updateStoneElite(g,e,dt){
 if(!e.stoneElite)return false;e.chargeCooldown=Math.max(0,(e.chargeCooldown||0)-dt);
 const c=e.chargeCast;
 if(c){const previous=c.age;c.age+=dt;
 if(!c.locked){c.angle=Math.atan2(g.player.y-c.y,g.player.x-c.x);if(c.age>=.55)c.locked=true;}
 const active=Math.max(0,Math.min(c.age,1.3)-Math.max(previous,.9));
 if(active>0&&!c.stopped){const length=1150*active,steps=Math.ceil(length/4);
 for(let i=0;i<steps;i++){const dx=Math.cos(c.angle)*length/steps,dy=Math.sin(c.angle)*length/steps;
 if(!g.chapter.canOccupy(e.x+dx,e.y+dy,e.radius)){c.stopped=true;c.recoverUntil=c.age+.4;e.chargeCooldown=6;break;}
 e.x+=dx;e.y+=dy;if(!c.hit&&Math.hypot(g.player.x-e.x,g.player.y-e.y)<29+10&&g.chapter.clearPath(e,g.player,3)){c.hit=true;g.hurt(22,'碎岩冲撞');}
 }}
 if(!c.stopped&&previous<1.3&&c.age>=1.3)e.chargeCooldown=6;
 if(c.age>=(c.recoverUntil??2.1))e.chargeCast=null;return true;
 }
 if(e.chargeCooldown===0&&Math.hypot(e.x-g.player.x,e.y-g.player.y)<=500&&g.chapter.clearPath(e,g.player,3)){g.emit('enemyWarning',{kind:'charge'});e.chargeCast={x:e.x,y:e.y,angle:Math.atan2(g.player.y-e.y,g.player.x-e.x),age:0,locked:false,hit:false,stopped:false};return true;}return false;
}
