// Marks resolve with a short visual afterglow after the actual hit.
export const MARK_AFTERGLOW=.25;
export const markReach=mark=>mark.radius+8;
export function markContainsPlayer(game,mark){
  const p=game.player;
  if(Math.hypot(p.x-mark.x,p.y-mark.y)>=markReach(mark))return false;
  if(mark.sourceX===undefined)return true;
  return game.chapter.clearPath({x:mark.sourceX,y:mark.sourceY},p,3);
}
export function firstThreateningMark(game){
  let first=null;
  for(const mark of game.effects){
    if(mark.type!=='danger'||mark.fired||mark.life<=0||(first&&mark.life>=first.life))continue;
    if(markContainsPlayer(game,mark))first=mark;
  }
  return first;
}
export function markName(mark){
  return ({spore:'孢子落点',earthfall:'沉砾落石',cough:mark.label==='余咳'?'余咳':'积祟呛咳'})[mark.attack]??'肺魇震荡';
}
