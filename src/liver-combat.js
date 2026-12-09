// First playable liver ranged attack; not the complete proposal's projectile fan.
export function updateLiverCaster(game,enemy,dt){
 if(game.chapter.id!=='liver'||enemy.kind!=='runner')return false;
 enemy.castRecovery=Math.max(0,(enemy.castRecovery||0)-dt);
 enemy.castCooldown=Math.max(0,(enemy.castCooldown??1.5)-dt);
 if(enemy.castRecovery>0)return true;
 const p=game.player,d=Math.hypot(p.x-enemy.x,p.y-enemy.y);
 if(d>340||!game.chapter.clearPath(enemy,p,3))return false;
 if(enemy.castCooldown===0){
 game.emit('enemyWarning',{kind:'spore'});enemy.castCooldown=4.5;enemy.castRecovery=1.5;
 game.effects.push({type:'danger',attack:'spore',x:p.x,y:p.y,sourceX:enemy.x,sourceY:enemy.y,radius:58,life:1.15,maxLife:1.15,damage:12,ownerId:enemy.id,fired:false,color:'#b3c978',label:'孢子落点 · 离开绿圈'});
 }
 return d>=190;
}

export function updateVineCaster(game,enemy,dt){
 if(game.chapter.id!=='liver'||enemy.kind!=='tank')return false;
 enemy.vineCooldown=Math.max(0,(enemy.vineCooldown??2)-dt);
 enemy.vineRecovery=Math.max(0,(enemy.vineRecovery||0)-dt);
 if(enemy.vineRecovery>0)return true;
 const p=game.player,d=Math.hypot(p.x-enemy.x,p.y-enemy.y);
 if(d>300||!game.chapter.clearPath(enemy,p,3))return false;
 if(enemy.vineCooldown===0){game.emit('enemyWarning',{kind:'vine'});enemy.vineCooldown=7;enemy.vineRecovery=1.6;
 game.hazards.push({kind:'vine',x:p.x,y:p.y,radius:70,warning:1,remaining:5,ownerId:enemy.id});
 if(game.hazards.length>6)game.hazards.shift();
 }
 return d>=160;
}
export function updateVines(game,dt){
 game.hazards=game.hazards.filter(z=>z.remaining>0&&game.enemies.some(e=>e.id===z.ownerId&&e.hp>0));
 let inside=false;
 for(const z of game.hazards){
 if(z.warning>0){z.warning=Math.max(0,z.warning-dt);continue;}
 z.remaining-=dt;
 if(z.remaining>0&&Math.hypot(game.player.x-z.x,game.player.y-z.y)<z.radius+8&&game.chapter.clearPath(z,game.player,3))inside=true;
 }
 game.player.vineSlow=inside;
 if(inside){game.vineTick=(game.vineTick||0)+dt;if(game.vineTick>=.5){game.vineTick-=.5;game.hurt(3,'藤区侵蚀');}}
 else game.vineTick=0;
 game.hazards=game.hazards.filter(z=>z.remaining>0);
}
