// Each mark locks onto the ground before impact. Later marks sample a fresh position.
export function updateSpleenCaster(game, enemy, dt) {
  if (game.chapter.id !== 'spleen' || !['elite','boss'].includes(enemy.kind)) return false;
  enemy.fallTimer = Math.max(0, (enemy.fallTimer ?? 1.5) - dt);
  if (enemy.fallTimer > 0) return enemy.fallsLeft > 0;
  const p = game.player;
  if (Math.hypot(p.x-enemy.x,p.y-enemy.y)>330 || !game.chapter.clearPath(enemy,p,3)) {
    enemy.fallsLeft = 0;
    return false;
  }
  const boss = enemy.kind === 'boss';
  if (!enemy.fallsLeft) enemy.fallsLeft = boss ? (enemy.hp < enemy.maxHp/2 ? 3 : 2) : 1;
  game.effects.push({type:'danger',attack:'earthfall',x:p.x,y:p.y,sourceX:enemy.x,sourceY:enemy.y,
    ownerId:enemy.id,radius:boss?66:50,damage:boss?18:10,color:'#d2a664',
    life:1.25,maxLife:1.25,fired:false,label:'落石 · 离开石印'});
  game.emit('enemyWarning',{kind:'earthfall',caster:enemy.kind});
  enemy.fallsLeft--;
  enemy.fallTimer = enemy.fallsLeft ? .7 : 4.5;
  return true;
}
