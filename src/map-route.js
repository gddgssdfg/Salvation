// Routes are UI state for a single run. The flow field is shared across player steps.
const routes=new WeakMap();

export function mapName(game,point) {
  if(point.deferred && !point.completed) return point.name+' · 待回访';
  const seen=game.discovered.has(game.chapter.tileAt(point.x,point.y));
  if(point.event?.id==='pulse_machine' && game.time<70) return seen?'肺门祭台':'未探明';
  return seen || point.kind==='entrance' || (point.event?.id==='pulse_machine' && game.time>=70) ? point.name : '未探明';
}
export function trackable(game,point) {
  if(point.completed) return point.kind==='trial' && game.canChallengeEarly();
  return ['spring','trial','encounter'].includes(point.kind) || (point.event?.id==='pulse_machine' && game.time>=70);
}
export function trackPoint(game,id) {
  const point=game.landmarks.find(l=>l.id===id && trackable(game,l));
  if(!point){routes.delete(game);return;}
  routes.set(game,{point,wasComplete:point.completed,flow:game.chapter.createFlow(point),tile:-1,steps:[]});
}
export function currentRoute(game) {
  const route=routes.get(game);
  if(!route) return null;
  const {point,flow}=route, {WORLD,tileAt,floorAt}=game.chapter;
  if(point.completed!==route.wasComplete || !trackable(game,point)){routes.delete(game);return null;}
  const tile=tileAt(game.player.x,game.player.y);
  if(tile===route.tile) return route;
  route.tile=tile;
  const steps=[];
  let cell=tile;
  while(flow[cell]>0) {
    const col=cell%WORLD.cols,row=Math.floor(cell/WORLD.cols);
    let next=cell;
    for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
      const x=col+dx,y=row+dy,index=y*WORLD.cols+x;
      if(floorAt(x,y) && flow[index]===flow[cell]-1) {
        next=index;
        steps.push({x:(x+.5)*WORLD.tile,y:(y+.5)*WORLD.tile});
        break;
      }
    }
    if(next===cell) break;
    cell=next;
  }
  if(flow[cell]===0) steps.push(point);
  // Always route through the current tile center before crossing a tile edge.
  if(steps.length) steps.unshift({x:(tile%WORLD.cols+.5)*WORLD.tile,y:(Math.floor(tile/WORLD.cols)+.5)*WORLD.tile});
  route.steps=steps;
  return route;
}
