import {PROP_META} from './lung-props.js';
const sceneryCache=new WeakMap();
// Decorative silhouettes stay wholly outside the walkable tiles. No gameplay RNG.
export function lungScenery(chapter){
 if(chapter.id!=='lung')return [];
 if(sceneryCache.has(chapter))return sceneryCache.get(chapter);
 const props=[],{WORLD,floorAt}=chapter,tile=WORLD.tile;
 for(let row=2;row<WORLD.rows-1;row++)for(let col=1;col<WORLD.cols-1;col++){
  const seed=(col*73+row*191)>>>0;
  if(seed%5!==0||floorAt(col,row)||![[-1,0],[1,0],[0,-1],[0,1]].some(([dx,dy])=>floorAt(col+dx,row+dy)))continue;
  const kind=['reed','stone','lantern'][seed%3],meta=PROP_META[kind],x=col*tile+tile/2,y=row*tile+tile-4;
  let clear=true;
  for(let r=Math.floor((y-meta.height)/tile);r<=Math.floor((y-1)/tile);r++)for(let c=Math.floor((x-meta.width/2)/tile);c<=Math.floor((x+meta.width/2-1)/tile);c++)if(floorAt(c,r))clear=false;
  if(clear)props.push(Object.freeze({kind,x,y}));
 }
 const result=Object.freeze(props);sceneryCache.set(chapter,result);return result;
}
export function pixelShadow(ctx,x,y,r=13){
 ctx.save();ctx.fillStyle='#07151855';
 ctx.fillRect(Math.round(x-r),Math.round(y-2),r*2,4);
 ctx.fillRect(Math.round(x-r*.7),Math.round(y-4),Math.round(r*1.4),8);
 ctx.fillStyle='#07151855';ctx.fillRect(Math.round(x-r*.5),Math.round(y-2),r,4);ctx.restore();
}
export function drawLoot(ctx,drop,time){
 const x=Math.round(drop.x),y=Math.round(drop.y),bob=Math.round(Math.sin(time*3+x*.07+y*.03)*2);
 pixelShadow(ctx,x,y+5,drop.type==='xp'?4:7);
 ctx.save();ctx.translate(x,y+bob);
 const box=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 if(drop.type==='xp'){
  box('#234c47',-3,-4,6,8);box('#76b9a2',-2,-3,4,6);box('#cbe5ba',-1,-4,2,4);box('#518f81',0,0,2,3);
 }else if(drop.type==='betel'){
  box('#283c2e',-6,-4,12,9);box('#916348',-5,-3,10,7);box('#c79865',-3,-3,3,5);box('#5e8b5c',0,-6,6,3);box('#9cb178',1,-6,3,1);
 }else{
  box('#253d42',-7,-4,14,8);box('#c8d6bf',-6,-2,9,4);box('#e8e6c9',-6,-2,9,1);box('#bd8758',3,-2,4,4);box('#e6b579',6,-2,1,4);
 }
 ctx.restore();
}
