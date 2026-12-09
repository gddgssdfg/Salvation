// A stationary cast leaves a lateral escape route. Both landing points are fixed at cast time.
export function updateLungElite(game,enemy,dt){
  if(game.chapter.id!=='lung'||game.daily||enemy.kind!=='elite')return false;
  enemy.coughRecovery=Math.max(0,(enemy.coughRecovery??0)-dt);
  enemy.coughCooldown=Math.max(0,(enemy.coughCooldown??2)-dt);
  if(enemy.coughRecovery>0)return true;
  if(enemy.coughCooldown>0)return false;
  const p=game.player, dx=p.x-enemy.x, dy=p.y-enemy.y, distance=Math.hypot(dx,dy);
  if(distance<1||distance>300||!game.chapter.clearPath(enemy,p,3))return false;
  if(game.effects.some(f=>f.attack==='cough'&&!f.fired))return false;

  const mark=(x,y,warning,label)=>{
    const life=warning+.25;
    game.effects.push({type:'danger',attack:'cough',ownerId:enemy.id,sourceX:enemy.x,sourceY:enemy.y,
      x,y,radius:38,damage:14,life,maxLife:life,fired:false,color:'#ebad79',label});
  };
  mark(p.x,p.y,1.05,'呛咳 · 横移');
  const retreat={x:p.x+88*dx/distance,y:p.y+88*dy/distance};
  if(game.chapter.canOccupy(retreat.x,retreat.y,12)&&game.chapter.clearPath(enemy,retreat,3)){
    mark(retreat.x,retreat.y,1.65,'余咳');
  }
  game.emit('enemyWarning',{kind:'cough'});
  enemy.coughRecovery=2.1;
  enemy.coughCooldown=7;
  return true;
}
