import {firstThreateningMark,markReach,markName} from './ground-danger.js';
import {currentRoute,mapName} from './map-route.js';
import {insideRing} from './heartbeat.js';
import {drawDefeatCue} from './defeat-visual.js';
import {drawProjectile} from './projectile-visual.js';
import {drawSpawnCue} from './spawn-visual.js';
import {drawLungProp} from './lung-props.js';
import {drawLungLandmarkEntity,isLungLandmark} from './lung-landmark-adapter.js';
import {lungScenery,pixelShadow,drawLoot} from './render-details.js';
import * as defaultWorld from './world.js';
import {heroFrame,heroCrop,cellFrame,cellCrop,enemyPose,spawnVisualProgress} from './animation.js';
import { VIEW, FLOOR, BRANCHES } from './world.js';
import { ELEMENTS } from './core.js';
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const wardFloor = new Image(); wardFloor.src = 'assets/lung-ward-floor.png';
const tissueFloor=new Image();tissueFloor.src='assets/lung-ground-anime.png';
const heroAtlas=new Image();heroAtlas.src='assets/hero-animation-v1.png';
function animatedHero(player,time,deathElapsed=0){
 if(!heroAtlas.complete||!heroAtlas.naturalWidth)return false;
 const frame=heroFrame(player,time,deathElapsed),crop=heroCrop(frame.row,frame.column),scale=.2;
 ctx.save();ctx.translate(Math.round(player.x),Math.round(player.y+12));ctx.scale(player.faceX<0?-1:1,1);
 ctx.imageSmoothingEnabled=false;
 if(player.hurtFlash>0)ctx.filter='brightness(1.35)';
 else if(player.invuln>0&&Math.floor(time*12)%2)ctx.globalAlpha*=.6;
 ctx.drawImage(heroAtlas,crop.x,crop.y,crop.width,crop.height,-crop.anchorX*scale,-crop.anchorY*scale,crop.width*scale,crop.height*scale);ctx.restore();return true;
}
const cellAtlas=new Image();cellAtlas.src='assets/cell-animation-v1.png';
function animatedCell(e,t){
 if(e.kind!=='cell'||!cellAtlas.complete||!cellAtlas.naturalWidth)return false;
 const frame=cellFrame(e,t),crop=cellCrop(frame.row,frame.column),scale=e.radius*4/362;
 ctx.save();ctx.imageSmoothingEnabled=false;
 if(e.flash>0)ctx.filter='brightness(1.5)';
 ctx.drawImage(cellAtlas,crop.x,crop.y,crop.width,crop.height,Math.round(e.x-crop.anchorX*scale),Math.round(e.y+12-crop.anchorY*scale),crop.width*scale,crop.height*scale);ctx.restore();return true;
}
const spriteAtlas=new Image();spriteAtlas.src='assets/combat-sprites-anime.png';
const spriteRects={player:[125,40,260,450],cell:[512,0,512,512],runner:[1024,0,512,512],tank:[0,512,512,512],elite:[512,512,512,512],boss:[1024,512,512,512]};
function drawSprite(id,x,y,width,height,flash=false,flip=false,tilt=0){
  if(!spriteAtlas.complete||!spriteAtlas.naturalWidth)return false;
  const [sx,sy,sw,sh]=spriteRects[id];ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(x),Math.round(y));ctx.rotate(tilt);ctx.scale(flip?-1:1,1);
  if(flash)ctx.filter="brightness(1.8)";
  ctx.drawImage(spriteAtlas,sx,sy,sw,sh,Math.round(-width/2),Math.round(-height+12),width,height);ctx.restore();return true;
}
let camera = {x:0,y:0}, lastGame = null;
function rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
function line(x1, y1, x2, y2, color, width = 1) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function circle(x, y, r, color, fill = true) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = 1; fill ? ctx.fill() : ctx.stroke(); }
function person(x, y, t, moving = false, invuln = false, facing = 1, dashing = false) {
  if (invuln && Math.floor(t * 18) % 2) return;
  const bob = moving ? Math.round(Math.sin(t * 17) * 2) : 0;
  pixelShadow(ctx,x,y+12,13);
  if(drawSprite('player',x,y+bob,34,55,false,facing<0,dashing?facing*.18:moving?Math.sin(t*17)*.035:0))return;
  rect(x - 7, y - 7 + bob, 14, 18, '#a6c4ad'); rect(x - 10, y - 3 + bob, 5, 10, '#688e81'); rect(x + 5, y - 3 + bob, 5, 10, '#688e81');
  rect(x - 6, y + 3 + bob, 12, 4, '#c4a46b'); rect(x - 5, y + 11, 4, 5, '#253e3b'); rect(x + 2, y + 11, 4, 5, '#253e3b');
  rect(x - 6, y - 19 + bob, 12, 12, '#dfc5a1'); rect(x - 7, y - 21 + bob, 14, 6, '#17222a'); rect(x - 4, y - 25 + bob, 8, 5, '#202c2f'); rect(x + 3, y - 21 + bob, 10, 2, '#c3ac71');
  rect(x - 3, y - 12 + bob, 2, 2, '#273335'); rect(x + 3, y - 12 + bob, 2, 2, '#273335');
}
function sword(x, y, angle, color) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(angle + Math.PI / 2);
  rect(-2, -15, 4, 23, color); rect(-1, -18, 2, 4, '#f3ecd3'); rect(-7, 5, 14, 3, '#c7ac71'); rect(-2, 8, 4, 7, '#886a4f'); ctx.restore();
}
function enemy(e, t) {
  if (e.warmup > 0) { drawSpawnCue(ctx,{x:e.x,y:e.y,radius:e.radius,kind:e.kind==='boss'?'boss':e.kind==='elite'?'elite':'normal',progress:spawnVisualProgress(e),time:t}); return; }
  const x = Math.round(e.x), y = Math.round(e.y), r = e.radius, c = e.flash > 0 ? '#eee5c7' : e.color;
  pixelShadow(ctx,x,y+r*.7,r*1.1);
  if(e.name&&['runner','tank'].includes(e.kind)){ctx.font='10px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#c5da91';ctx.fillText(e.name,x,y-r-20);}
  const pose=enemyPose(e,t);
  const rendered=animatedCell(e,t)||drawSprite(e.kind,x,y+pose.bob,e.kind==='boss'?100:e.kind==='elite'?78:r*4,e.kind==='boss'?100:e.kind==='elite'?78:r*4,e.flash>0,false,pose.tilt);
  if (e.kind === 'boss' || e.kind === 'elite') {
    const large = e.kind === 'boss'; if(!rendered){rect(x - r, y - r * .6, r * 2, r * 1.4, '#374c42'); rect(x - r + 5, y - r, r * 2 - 10, r * 1.5, c);
    rect(x - r - 5, y - r * .2, 9, r, c); rect(x + r - 4, y - r * .2, 9, r, c);
    rect(x - 14, y - 12, 8, 5, '#202c2e'); rect(x + 6, y - 12, 8, 5, '#202c2e'); rect(x - 5, y + 2, 10, 10, '#483c35');
    if (large) { rect(x - r, y - r - 9, 10, 16, '#dec493'); rect(x + r - 10, y - r - 9, 10, 16, '#dec493'); }
    }
    rect(x - r, y - r - 18, r * 2, 4, '#0d1b1d'); rect(x - r, y - r - 18, Math.round(r * 2 * Math.max(0, e.hp / e.maxHp)), 4, '#d4ad75');
    ctx.font = '10px "Microsoft YaHei"'; ctx.textAlign = 'center'; ctx.fillStyle = '#e3c28d'; ctx.fillText(e.name||(large?'肺魇':'积祟'), x, y - r - 23);
  } else if(!rendered) {
    const wobble = Math.sin(t * 5 + e.id) * 2; rect(x - r + 3, y - r, r * 2 - 6, r * 2, c); rect(x - r, y - r + 4, r * 2, r * 2 - 8, c);
    rect(x - 5, y - 4, 3, 3, '#213532'); rect(x + 3, y - 4, 3, 3, '#213532'); rect(x - 3, y + 2, 5, 3, '#4a5542');
    rect(x - r - 3, y + wobble, 4, 4, c); rect(x + r - 1, y - wobble, 4, 4, c);
  }
  if(!['elite','boss'].includes(e.kind)&&e.hp>0&&e.hp<e.maxHp&&e.healthReveal>0){
    ctx.save();ctx.globalAlpha=Math.min(1,e.healthReveal*4);const w=22,yBar=y-r-12;
    rect(x-w/2-1,yBar-1,w+2,5,'#142728');rect(x-w/2,yBar,w,3,'#394e46');rect(x-w/2,yBar,Math.max(1,Math.round(w*e.hp/e.maxHp)),3,'#c6bb86');ctx.restore();
  }
  if(e.element){const element=ELEMENTS.find(v=>v.id===e.element);rect(x-2,y-r-5,4,3,element.color);}
  if(e.burnTime>0){rect(x-5,y+2,3,5,'#ec9e56');rect(x+3,y-2,3,6,'#e7b06b');}
}

function terrain(t, chapter) {
  const {WORLD,BRANCHES,floorAt}=chapter;
  const groundTexture = chapter.id === 'lung' && wardFloor.naturalWidth ? wardFloor : tissueFloor;
  const repeatTiles = groundTexture === wardFloor ? 16 : 32;
  rect(camera.x, camera.y, VIEW.width, VIEW.height, '#0b151a');
  const tsize = WORLD.tile, c0 = Math.floor(camera.x / tsize) - 1, r0 = Math.floor(camera.y / tsize) - 1;
  const c1 = Math.ceil((camera.x + VIEW.width) / tsize) + 1, r1 = Math.ceil((camera.y + VIEW.height) / tsize) + 1;
  for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) {
    const x = col * tsize, y = row * tsize, seed = ((col * 73 + row * 191) >>> 0) % 29;
    if (!floorAt(col, row)) {
      if (floorAt(col - 1, row) || floorAt(col + 1, row) || floorAt(col, row - 1) || floorAt(col, row + 1)) {
        rect(x, y, 40, 40, '#26312f'); rect(x + 5, y + 5, 30, 30, '#37453a'); rect(x + 10, y + 13, 19, 14, '#475345');
      } else if (seed < 4) { rect(x + 8, y + 12, 16, 2, '#1c2a2b'); }
      continue;
    }
    rect(x, y, 40, 40, seed < 10 ? '#243a37' : seed < 20 ? '#203632' : '#293e37');
    if(groundTexture.complete&&groundTexture.naturalWidth){const unit=groundTexture.naturalWidth/repeatTiles;ctx.drawImage(groundTexture,(col%repeatTiles)*unit,(row%repeatTiles)*unit,unit,unit,x,y,40,40);rect(x,y,40,40,chapter.id==='spleen'?'#614a3099':'#10252144');}
    if (!groundTexture.naturalWidth && seed < 5) { rect(x + 5, y + 24, 15, 3, '#4b6651'); rect(x + 9, y + 17, 3, 12, '#5f795a'); rect(x + 17, y + 21, 2, 9, '#3b5944'); }
    if(groundTexture !== wardFloor && seed<3){rect(x+7,y+28,20,3,'#142e2a55');rect(x+9,y+23,2,7,'#56735b');rect(x+14,y+19,2,10,'#6b8361');rect(x+19,y+24,2,6,'#45684f');}
    if (groundTexture !== wardFloor && seed > 24) { line(x + 23, y + 3, x + 28, y + 12, '#152d2c'); line(x + 28, y + 12, x + 20, y + 17, '#152d2c'); }
    if (!floorAt(col, row - 1)) rect(x, y, 40, 4, '#b3a574');
    if (!floorAt(col, row + 1)) rect(x, y + 36, 40, 4, '#817a58');
    if (!floorAt(col - 1, row)) rect(x, y, 4, 40, '#9b9468');
    if (!floorAt(col + 1, row)) rect(x + 36, y, 4, 40, '#7b7958');
  }
  ctx.save(); ctx.beginPath();
  for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) if (floorAt(col, row)) ctx.rect(col * 40, row * 40, 40, 40);
  ctx.clip();
  for (const branch of BRANCHES) {
    ctx.beginPath(); branch.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = '#96ab7030'; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = '#a7b78b30'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (let i = 0; i < 22; i++) { const x = camera.x + (i * 173 + t * (3 + i % 3)) % 960, y = camera.y + (i * 73 + Math.sin(t + i) * 8) % 600; rect(x, y, 2, 2, '#d0cd8c70'); }
  ctx.restore();
}
function landmarkRing(targetCtx, x, y, radius, color) {
  targetCtx.beginPath(); targetCtx.arc(x, y, radius, 0, Math.PI * 2);
  targetCtx.strokeStyle = targetCtx.fillStyle = color; targetCtx.lineWidth = 1; targetCtx.stroke();
}
function landmarkLabel(targetCtx, l) {
  targetCtx.font = '12px "Microsoft YaHei"'; targetCtx.textAlign = 'center';
  targetCtx.fillStyle = l.completed ? '#789a83' : '#d5d1a4';
  targetCtx.fillText(l.name + (l.completed ? (l.kind === 'encounter' ? ' · 已结束' : ' · 已取') : ''), l.x, l.y - (l.kind === 'trial' ? 44 : 55));
}
export function drawLungLandmarkForEntity(targetCtx, l, t) {
  if (!isLungLandmark(l.kind)) return false;
  targetCtx.save();
  try {
    if (l.kind === 'trial') {
      landmarkRing(targetCtx, l.x, l.y, l.radius, l.completed ? '#58796a40' : l.active ? '#e2c78690' : '#8bbca34a');
      landmarkRing(targetCtx, l.x, l.y, l.radius - 8, '#74977b35');
    }
    drawLungLandmarkEntity(targetCtx, l, t);
    if (l.kind === 'trial' && l.active && !l.completed) {
      const duration = l.duration || 18;
      const elapsed = Number.isFinite(l.progress) ? l.progress : 0;
      const ratio = Math.max(0, Math.min(1, elapsed / duration));
      targetCtx.fillStyle = '#112923'; targetCtx.fillRect(l.x - 65, l.y + 34, 130, 5);
      targetCtx.fillStyle = '#dec086'; targetCtx.fillRect(l.x - 65, l.y + 34, 130 * ratio, 5);
      targetCtx.font = '11px "Microsoft YaHei"'; targetCtx.textAlign = 'center'; targetCtx.fillStyle = '#dfd9b6';
      targetCtx.fillText(`驻守 ${elapsed.toFixed(1)} / ${duration} 秒`, l.x, l.y + 58);
    }
    landmarkLabel(targetCtx, l);
    return true;
  } finally {
    targetCtx.restore();
  }
}
export function drawLandmarkForChapter(targetCtx, l, t, player, chapterId = 'lung') {
  return chapterId === 'lung' && drawLungLandmarkForEntity(targetCtx, l, t);
}
function landmark(l, t, player, chapterId = 'lung') {
  if(l.kind==='trial'&&l.active&&!l.completed){
    const inside=Math.hypot(player.x-l.x,player.y-l.y)<l.radius;
    ctx.save();ctx.font='11px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle=inside?'#b8ddbf':'#ebba8c';
    ctx.fillText(inside?'阵内驻守 · 进度增长':'已离阵 · 进度缓慢回退',l.x,l.y+76);
    const ratio=Math.max(0,Math.min(1,l.progress/(l.duration||18)));
    ctx.beginPath();ctx.arc(l.x,l.y,l.radius,-Math.PI/2,-Math.PI/2+ratio*Math.PI*2);ctx.strokeStyle=inside?'#cfdfa3':'#c39471';ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  if (drawLandmarkForChapter(ctx, l, t, player, chapterId)) return;
  if (l.kind === 'trial') {
    circle(l.x, l.y, l.radius, l.completed ? '#58796a40' : l.active ? '#e2c78690' : '#8bbca34a', false);
    circle(l.x, l.y, l.radius - 8, '#74977b35', false);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rect(l.x + Math.cos(a) * l.radius - 4, l.y + Math.sin(a) * l.radius - 4, 8, 8, l.active ? '#d6b876' : '#779878'); }
    rect(l.x-30,l.y-13,60,30,'#182f2b');rect(l.x-27,l.y-16,54,25,l.completed?'#38574c':'#607768');rect(l.x-22,l.y-13,44,2,'#92a28a');line(l.x-20,l.y+3,l.x+20,l.y+3,'#384f43');
    for(const dx of [-22,0,22]){rect(l.x+dx-3,l.y-23,6,8,'#30473d');rect(l.x+dx-2,l.y-25,4,3,l.completed?'#52665a':l.active?'#f4d797':'#a9b18b');}
    if (l.active) {
      rect(l.x - 65, l.y + 34, 130, 5, '#112923'); rect(l.x - 65, l.y + 34, 130 * l.progress / (l.duration||18), 5, '#dec086');
      ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = '#dfd9b6'; ctx.fillText(`驻守 ${l.progress.toFixed(1)} / ${l.duration||18} 秒`, l.x, l.y + 58);
    }
  } else if(l.kind==='encounter'){
    pixelShadow(ctx,l.x,l.y+9,20);rect(l.x-18,l.y-12,36,22,'#263f39');rect(l.x-16,l.y-13,32,19,l.completed?'#52624d':'#967957');rect(l.x-16,l.y-13,32,3,'#b99b6c');rect(l.x-2,l.y-7,4,7,'#d1b778');if(!l.completed){rect(l.x-12,l.y-24,17,17,'#c8c5a1');rect(l.x-14,l.y-25,21,3,'#7c7255');line(l.x-8,l.y-18,l.x+1,l.y-18,'#6a775f');line(l.x-8,l.y-13,l.x-2,l.y-13,'#6a775f');}
  } else if (l.kind === 'spring') {
    circle(l.x, l.y, 45, '#183b3e'); circle(l.x, l.y, 39, l.completed ? '#29423f' : '#4e8b80');
    for (let i = 0; i < 4; i++) circle(l.x, l.y, (t * 12 + i * 10) % 40, l.completed ? '#426057' : '#a7ceb07a', false);
    rect(l.x - 8, l.y - 32, 16, 38, '#7c8e70'); rect(l.x - 13, l.y - 36, 26, 6, '#b3bb88');
  } else {
    circle(l.x, l.y, l.radius, '#8e9b6855', false); circle(l.x, l.y, l.radius - 10, '#8e9b6830', false);
    rect(l.x-48,l.y-23,96,54,'#172f2c');rect(l.x-44,l.y-27,88,50,'#496254');rect(l.x-40,l.y-23,80,2,'#81927a');
    for(let i=-1;i<=1;i++)line(l.x-39,l.y+i*14,l.x+39,l.y+i*14,'#314a40');line(l.x,l.y-22,l.x,l.y+20,'#314a40');
    drawLungProp(ctx,{kind:'lantern',x:l.x-39,y:l.y-22,time:t});drawLungProp(ctx,{kind:'lantern',x:l.x+39,y:l.y-22,time:t});
  }
  ctx.font = '12px "Microsoft YaHei"'; ctx.textAlign = 'center'; ctx.fillStyle = l.completed ? '#789a83' : '#d5d1a4';
  ctx.fillText(l.name + (l.completed ? (l.kind==='encounter'?' · 已结束':' · 已取') : ''), l.x, l.y - (l.kind === 'trial' ? 44 : 55));
}
function onScreen(x, y, pad = 50) { return x > camera.x - pad && x < camera.x + VIEW.width + pad && y > camera.y - pad && y < camera.y + VIEW.height + pad; }
export function drawMap(target, game, large = false) {
  const {WORLD,FLOOR,BRANCHES,tileAt}=game?.chapter||defaultWorld;
  const c = target.getContext('2d'), w = target.width, h = target.height;
  c.clearRect(0,0,w,h); c.fillStyle = '#101f22'; c.fillRect(0,0,w,h);
  const margin = large ? 30 : 7, scale = Math.min((w-margin*2)/WORLD.width, (h-margin*2)/WORLD.height), ox = (w-WORLD.width*scale)/2, oy=(h-WORLD.height*scale)/2;
  for (const tile of FLOOR) {
    const revealed = game?.discovered.has(tile.index);
    c.fillStyle = revealed ? '#718e72' : '#2c4241'; c.fillRect(ox + (tile.x - 20) * scale, oy + (tile.y - 20) * scale, Math.ceil(40 * scale), Math.ceil(40 * scale));
  }
  if (large) {
    c.strokeStyle = '#b6ba8233'; c.lineWidth=2;
    for (const branch of BRANCHES) { c.beginPath(); branch.forEach(([x,y],i)=>i?c.lineTo(ox+x*scale,oy+y*scale):c.moveTo(ox+x*scale,oy+y*scale));c.stroke(); }
  }
  if (!game) return;
  const route=currentRoute(game);
  if(route?.steps.length) {
    c.save();c.beginPath();c.moveTo(ox+game.player.x*scale,oy+game.player.y*scale);
    for(const step of route.steps)c.lineTo(ox+step.x*scale,oy+step.y*scale);
    c.strokeStyle='#bde6d3';c.lineWidth=large?2:1;c.stroke();
    const end=route.point;
    c.strokeRect(ox+end.x*scale-5,oy+end.y*scale-5,10,10);c.restore();
  }
  for (const l of game.landmarks) {
    if (!game.discovered.has(tileAt(l.x,l.y)) && l.kind !== 'entrance' && !large) continue;
    const seen = game.discovered.has(tileAt(l.x,l.y)), x=ox+l.x*scale,y=oy+l.y*scale;
    c.fillStyle=l.completed?'#65857a':seen?(l.kind==='spring'?'#7fdbd4':'#e4bf7c'):'#74827b'; c.fillRect(x-3,y-3,6,6);
    if (large) { c.font='12px "Microsoft YaHei"';c.textAlign='center';c.fillText(mapName(game,l),x,y-9); }
  }
  const boss = game.enemies.find(e=>e.kind==='boss');
  if (boss) { c.fillStyle='#ef9275';c.beginPath();c.arc(ox+boss.x*scale,oy+boss.y*scale,large?6:3,0,Math.PI*2);c.fill(); }
  const p=game.player;
  c.strokeStyle='#d6d8a480';c.lineWidth=1;c.strokeRect(ox+camera.x*scale,oy+camera.y*scale,VIEW.width*scale,VIEW.height*scale);
  c.fillStyle='#f5e9b7';c.beginPath();c.arc(ox+p.x*scale,oy+p.y*scale,large?5:3,0,Math.PI*2);c.fill();
  if (large) { c.font='12px "Microsoft YaHei"';c.fillText('你在这里',ox+p.x*scale,oy+p.y*scale+20); }
}
function compass(game) {
  const boss = game.enemies.find(e=>e.kind==='boss');
  const pinned=currentRoute(game)?.point;
  const target = boss || pinned || game.landmarks.filter(l=>!l.completed&&['trial','spring'].includes(l.kind)).sort((a,b)=>Math.hypot(a.x-game.player.x,a.y-game.player.y)-Math.hypot(b.x-game.player.x,b.y-game.player.y))[0];
  if (!target || onScreen(target.x,target.y,-25)) return;
  const dx=target.x-game.player.x,dy=target.y-game.player.y,angle=Math.atan2(dy,dx),r=Math.min(400/Math.max(.01,Math.abs(Math.cos(angle))),205/Math.max(.01,Math.abs(Math.sin(angle))));
  const x=480+Math.cos(angle)*r,y=300+Math.sin(angle)*r;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=boss?'#e19475':'#c6c38b';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-6);ctx.lineTo(-5,6);ctx.fill();ctx.restore();
  ctx.font='10px "Microsoft YaHei"';ctx.textAlign='center';ctx.fillStyle='#e1d8b6';ctx.fillText(`${boss?game.chapter.bossName:pinned?mapName(game,pinned):target.name} · ${Math.round(Math.hypot(dx,dy)/10)}丈`,x,y+20);
}
function sequenceHint(e) {
  if(e.sequenceKind==='flood') return '涨潮 · 横移出水道';
  if(e.sequenceKind==='ebb') return '退潮 · 潮环向内收';
  return e.sequenceKind==='heartbeat'?'心脉震荡 · 避开亮环':'万木归束 · 连续侧移';
}
function drawHeartWarning(game) {
  const p = game.player;
  if (!['heart','kidney'].includes(game.chapter.id) || p.hp <= 0) return;
  let soonest = Infinity;
  let duration = 1;
  for (const enemy of game.enemies) {
    const frame = enemy.sequenceFrame;
    if (enemy.hp <= 0 || frame?.state !== 'telegraph' || frame.geometry?.shape !== 'ring') continue;
    if (frame.warningRemaining >= soonest || !insideRing(frame.geometry, p)) continue;
    if (!game.chapter.clearPath(frame.geometry, p, 3)) continue;
    soonest = frame.warningRemaining;
    duration = enemy.sequence.spec.telegraph;
  }
  if (!Number.isFinite(soonest)) return;
  const x = Math.round(p.x), y = Math.round(p.y) - 49;
  ctx.save();
  rect(x - 33, y - 12, 66, 19, '#17232a');
  ctx.font = 'bold 11px "Microsoft YaHei"';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdfac';
  ctx.fillText('离开亮环', x, y);
  rect(x - 30, y + 3, 60, 2, '#65534d');
  rect(x - 30, y + 3, Math.round(60 * (1 - soonest / duration)), 2, '#ffb782');
  ctx.restore();
}

export function render(game, screen, t, dt, moving) {
  ctx.imageSmoothingEnabled=false;
  if (!game || ['menu','about','hospital','weapons'].includes(screen)) {
    rect(0,0,960,600,'#142528');
    for(let i=0;i<40;i++) { const x=(i*173+t*3)%960,y=(i*79)%600;rect(x,y,2,2,'#8ca27855'); }
    const scale=.145,ox=420,oy=90;
    for(const cell of FLOOR) rect(ox+(cell.x-20)*scale,oy+(cell.y-20)*scale,6,6,'#70916e40');
    for(const branch of BRANCHES) {ctx.beginPath();branch.forEach(([x,y],i)=>i?ctx.lineTo(ox+x*scale,oy+y*scale):ctx.moveTo(ox+x*scale,oy+y*scale));ctx.strokeStyle='#b5ba7d55';ctx.lineWidth=3;ctx.stroke();}
    person(650,350,t);for(let i=0;i<4;i++){const a=t*.4+i*Math.PI/2;sword(650+Math.cos(a)*90,350+Math.sin(a)*90,a,'#d6ddbf');}
    return;
  }
  game.chapter.followCamera(camera,game.player,dt,lastGame!==game);lastGame=game;
  ctx.save();ctx.translate(-Math.round(camera.x),-Math.round(camera.y));terrain(game.time,game.chapter);
  const route=currentRoute(game);
  if(route) for(const step of route.steps.slice(0,5)){
    rect(step.x-3,step.y-2,6,4,'#182b29');
    rect(step.x-2,step.y-1,4,2,'#bde6d3');
  }
  for(const prop of lungScenery(game.chapter))if(onScreen(prop.x,prop.y,80))drawLungProp(ctx,{...prop,time:game.time});
  for(const z of game.hazards||[]){if(!onScreen(z.x,z.y,100))continue;circle(z.x,z.y,z.radius,z.warning>0?'#d3bf6b33':'#648e5766');circle(z.x,z.y,z.radius,z.warning>0?'#e0ca80':'#a5c481',false);
    if(z.warning<=0){for(let i=-2;i<=2;i++)line(z.x-45,z.y+i*18,z.x+45,z.y+i*18+12,'#a1bc7055',2);}
    ctx.font='12px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#e2dbac';ctx.fillText(z.warning>0?'藤芽将生 · 离开黄圈':'藤区 · 减速与持续伤害',z.x,z.y-z.radius-8);
  }
  for(const l of game.landmarks){
    if(!onScreen(l.x,l.y,180))continue;
    landmark(l,game.time,game.player,game.chapter.id);
    if(!l.active||!l.pulseSpots)continue;
    l.pulseSpots.forEach((spot,i)=>{
      const {x,y}=spot,active=i===l.pulsesLit,lit=i<l.pulsesLit;
      const color=active?'#acf2cf':lit?'#719f8b':'#7f7562';
      circle(x,y,active?20:8,color,false);
      rect(x-5,y-2,10,4,color);
      rect(x-2,y-5,4,10,color);
      if(active){
        const lift=Math.round(2*Math.sin(game.time*5));
        line(x-4,y-29+lift,x,y-25+lift,color,2);
        line(x,y-25+lift,x+4,y-29+lift,color,2);
      }
    });
  }
  for(const drop of game.drops)if(onScreen(drop.x,drop.y))drawLoot(ctx,drop,game.time);
  for(const e of game.enemies){const c=e.chargeCast;if(!c||e.hp<=0||c.age>=.9)continue;ctx.save();ctx.beginPath();for(const tile of game.chapter.FLOOR)if(onScreen(tile.x,tile.y,40))ctx.rect(tile.x-20,tile.y-20,40,40);ctx.clip();ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.fillStyle=c.locked?'#dca77577':'#d1ca7955';ctx.fillRect(-39,-39,538,78);ctx.strokeStyle='#e6d39c';ctx.strokeRect(-39,-39,538,78);ctx.restore();ctx.font='12px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#eee0b7';ctx.fillText('碎岩冲撞 · 向侧面躲',c.x,c.y-55);}
  for(const e of game.enemies){const c=e.eliteCast;if(!c||e.hp<=0||c.age>=1.25)continue;ctx.save();ctx.beginPath();for(const tile of game.chapter.FLOOR)if(onScreen(tile.x,tile.y,40))ctx.rect(tile.x-20,tile.y-20,40,40);ctx.clip();ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,320,-35*Math.PI/180,35*Math.PI/180);ctx.closePath();ctx.fillStyle=c.age<.9?'#7ecbb055':'#e4bb7baa';ctx.fill();ctx.strokeStyle='#bce2cc';ctx.stroke();ctx.restore();ctx.font='12px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#eee0b7';ctx.fillText('浊水横扫 · 绕到侧后方',c.x,c.y-55);}
  for(const e of game.enemies){const f=e.sequenceFrame,z=f?.geometry;if(!z||e.hp<=0)continue;ctx.save();ctx.beginPath();for(const tile of game.chapter.FLOOR)if(onScreen(tile.x,tile.y,40))ctx.rect(tile.x-20,tile.y-20,40,40);ctx.clip();ctx.fillStyle=(e.sequenceKind==='ebb'||e.sequenceKind==='flood')?(f.state==='active'?'#89dce8bb':'#569cac88'):(f.state==='active'?'#efa082aa':'#dfb07555');ctx.strokeStyle='#efd6a3';ctx.lineWidth=2;
    if(z.shape==='ring'){ctx.beginPath();ctx.arc(z.x,z.y,z.outerRadius,0,Math.PI*2);ctx.moveTo(z.x+z.innerRadius,z.y);ctx.arc(z.x,z.y,z.innerRadius,0,Math.PI*2,true);ctx.fill('evenodd');ctx.stroke();}else{ctx.translate(z.x,z.y);ctx.rotate(z.angle);ctx.fillRect(0,-z.halfWidth,z.length,z.width);ctx.strokeRect(0,-z.halfWidth,z.length,z.width);}ctx.restore();ctx.font='12px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#eeddb3';ctx.fillText(e.pulseRings ? ('脉搏 '+(f.pulse+1)+' / '+e.pulseRings.length+' · 避开亮环') : sequenceHint(e),e.x,e.y-60);
  }
  for(const e of game.enemies){const c=e.bossCast;if(e.hp<=0)continue;
    if(e.bossTransition>0){circle(e.x,e.y,90,'#d4cb81',false);ctx.font='14px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#eee1a0';ctx.fillText('青魇 · 二阶段',e.x,e.y-100);}
    if(!c)continue;const m=c.move;if(c.age>=m.telegraphSec+m.activeSec)continue;
    ctx.save();ctx.beginPath();for(const tile of game.chapter.FLOOR)if(onScreen(tile.x,tile.y,40))ctx.rect(tile.x-20,tile.y-20,40,40);ctx.clip();ctx.globalAlpha=c.age<m.telegraphSec?.4:.8;ctx.fillStyle=ctx.strokeStyle=c.locked?'#e3aa73':'#c0d58a';ctx.lineWidth=2;
    if(m.shape==='line'){ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.fillRect(0,-m.width/2,m.range,m.width);ctx.strokeRect(0,-m.width/2,m.range,m.width);}
    else{ctx.beginPath();ctx.arc(c.x,c.y,m.range,0,Math.PI*2);ctx.arc(c.x,c.y,m.minRange,0,Math.PI*2,true);ctx.fill('evenodd');ctx.stroke();}ctx.restore();
    ctx.font='12px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#f0dfb3';ctx.fillText(m.name+' · '+m.cueDodge,c.x,c.y-65);
  }
  const visibleEnemies=game.enemies.filter(e=>onScreen(e.x,e.y,80)).sort((a,b)=>a.y-b.y);
  for(const e of visibleEnemies)if(e.y<=game.player.y)enemy(e,game.time);
  const p=game.player,element=ELEMENTS.find(e=>e.id===p.element);
  const mainRing=game.weapon.pattern==='orbit'?game.mainAttackRange():0;
  if(mainRing)circle(p.x,p.y,mainRing,'#d7d8a54d',false);
  if(game.offhand?.pattern==='orbit' && Math.abs(game.offhandStats.range-mainRing)>1){
    ctx.save();
    ctx.setLineDash([3,6]);
    circle(p.x,p.y,game.offhandStats.range,'#acbfce66',false);
    ctx.restore();
  }
  if(p.dashTime>0&&p.hp>0)for(let i=3;i>=1;i--){const x=p.x-p.dx*i*11,y=p.y-p.dy*i*11;if(!game.chapter.canOccupy(x,y,12))continue;ctx.save();ctx.globalAlpha=.22/i;animatedHero({...p,x,y,hurtFlash:0,invuln:0},game.time);ctx.restore();}
  pixelShadow(ctx,p.x,p.y+12,13);
  if(!animatedHero(p,game.time,game.deathElapsed||0))person(p.x,p.y,game.time,Math.abs(p.dx)+Math.abs(p.dy)>0&&moving,p.invuln>0,p.dx,p.dashTime>0);for(const s of (p.hp>0?game.swords():[]))sword(s.x,s.y,s.angle,s.offhand?game.offhand.color:element?.color||'#d6dfc4');
  if(p.shield>0){circle(p.x,p.y,25,'#e1c68988',false);circle(p.x,p.y,28,'#e1c68940',false);}
  if(p.hp>0&&game.weapon.pattern!=='orbit'){
    if(game.weapon.id==='spear'){line(p.x+10,p.y+18,p.x+22,p.y-28,'#c9b187',3);rect(p.x+20,p.y-32,4,9,'#e3e5cd');}
    else if(game.weapon.id==='bow'){ctx.beginPath();ctx.arc(p.x+9,p.y,16,-1.3,1.3);ctx.strokeStyle='#b7b882';ctx.lineWidth=3;ctx.stroke();line(p.x+13,p.y-15,p.x+13,p.y+15,'#d7dbbe');}
    else if(game.weapon.id==='whisk'){line(p.x+10,p.y+8,p.x+17,p.y-18,'#c6b28b',3);for(let i=0;i<5;i++)line(p.x+17,p.y-18,p.x+26+i*2,p.y-7+i*3,'#b9d6ca',2);}
    else sword(p.x+18,p.y-6,-.4,'#dfcca2');
  }
  for(const e of visibleEnemies)if(e.y>p.y)enemy(e,game.time);
  const activeTrials=new Set(game.landmarks.filter(l=>l.active&&l.wave).map(l=>l.id));
  for(const e of visibleEnemies)if(activeTrials.has(e.trialId)&&e.hp>0)rect(e.x-2,e.y-e.radius-16,4,4,'#bde4bc');
  for(const bolt of game.projectiles)if(onScreen(bolt.x,bolt.y))drawProjectile(ctx,{x:bolt.x,y:bolt.y,angle:bolt.angle,kind:bolt.visualKind||'arrow',color:bolt.color,time:game.time});
  const urgentMark=firstThreateningMark(game);
  for(const fx of game.effects){
    if(!onScreen(fx.x,fx.y,200))continue;
    const victoryAge = screen==='victory' && fx.defeatKind==='boss' ? game.victoryElapsed : 0;
    const progress=Math.min(1,1-(fx.life-victoryAge)/fx.maxLife);ctx.globalAlpha=Math.min(1,fx.life*3);
    if(fx.type==='ring'){circle(fx.x,fx.y,fx.radius*progress,fx.color,false);circle(fx.x,fx.y,fx.radius*progress*.8,fx.color,false);}
    if(fx.type==='danger'){
      const charge=Math.min(1,(fx.maxLife-fx.life)/(fx.maxLife-.25));
      ctx.globalAlpha=fx.fired?.55:.12+charge*.15;circle(fx.x,fx.y,fx.radius,fx.color);
      ctx.globalAlpha=1;circle(fx.x,fx.y,markReach(fx),fx===urgentMark?'#fff0bb':fx.color,false);
      if(!fx.fired){circle(fx.x,fx.y,fx.radius*(1-charge),'#ffe2a5',false);
        ctx.font='bold 12px "Microsoft YaHei"';ctx.textAlign='center';ctx.fillStyle='#ffe2a5';ctx.fillText(fx===urgentMark?(fx.label||'震荡 · 离开红圈'):markName(fx),fx.x,fx.y-markReach(fx)-8);
      }
    }
    if(fx.type==='cellDeath'){if(!animatedCell({...fx,kind:'cell',deathLife:fx.life},game.time)){circle(fx.x,fx.y,fx.radius*(1-progress),fx.color);}}
    if(fx.type==='impact'){ctx.save();ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle);for(let i=0;i<5;i++){const a=(i-2)*.65,d=3+progress*fx.radius;line(Math.cos(a)*d,Math.sin(a)*d,Math.cos(a)*(d+5*(1-progress)),Math.sin(a)*(d+5*(1-progress)),fx.color,2);}ctx.restore();}
    if(fx.type==='burst')drawDefeatCue(ctx,{x:fx.x,y:fx.y,radius:fx.radius||20,kind:fx.defeatKind||'normal',progress,color:fx.color});
    if(fx.type==='slash'){ctx.save();ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle);const width=(fx.width>=10?fx.width*6/28:6)*(1-progress);ctx.fillStyle=fx.color;ctx.beginPath();ctx.moveTo(0,-width);ctx.lineTo(fx.radius,0);ctx.lineTo(0,width);ctx.closePath();ctx.fill();line(0,0,fx.radius*.9,0,'#fff1cf',Math.max(1,2*(1-progress)));ctx.restore();}
    if(fx.type==='sweep'){ctx.beginPath();ctx.arc(fx.x,fx.y,fx.radius,fx.angle-fx.width,fx.angle+fx.width);ctx.strokeStyle=fx.color;ctx.lineWidth=7*(1-progress)+1;ctx.stroke();ctx.beginPath();ctx.arc(fx.x,fx.y,fx.radius-3,fx.angle-fx.width*.7,fx.angle+fx.width*.7);ctx.strokeStyle='#f5ebce';ctx.lineWidth=2*(1-progress)+.5;ctx.stroke();}
    ctx.globalAlpha=1;
  }
  ctx.font='bold 12px monospace';ctx.textAlign='center';
  for(const n of game.numbers){if(!onScreen(n.x,n.y))continue;ctx.globalAlpha=Math.min(1,n.life*3);ctx.strokeStyle='#122025';ctx.lineWidth=3;ctx.strokeText(n.text,Math.round(n.x),Math.round(n.y));ctx.fillStyle=n.color;ctx.fillText(n.text,Math.round(n.x),Math.round(n.y));}ctx.globalAlpha=1;
  drawHeartWarning(game);
  ctx.restore();compass(game);
  const boss=game.enemies.find(e=>e.kind==='boss'&&e.hp>0);
  if(boss){
    ctx.save();const x=290,y=112,w=380,ratio=Math.max(0,Math.min(1,boss.hp/boss.maxHp));
    rect(x-12,y-25,w+24,67,'#0c1c20dd');rect(x,y,w,8,'#34423a');rect(x,y,w*ratio,8,'#c5a76e');
    if(game.chapter.id==='liver')line(x+w/2,y-2,x+w/2,y+10,'#f0e3b2',2);
    ctx.textAlign='center';ctx.font='12px Microsoft YaHei';ctx.fillStyle='#eee0bb';
    ctx.fillText(game.chapter.bossName+' · '+Math.ceil(boss.hp)+' / '+boss.maxHp+(boss.bossPhase?' · '+(boss.bossPhase===2?'木狱':'蔓行'):''),x+w/2,y-9);
    const cast=boss.bossCast;let hint='保持走位，观察下一招';
    if(boss.warmup>0)hint='首领即将现身';
    else if(boss.bossTransition>0)hint='正在换阶段 · 暂停攻击，准备躲避';
    else if(boss.sequenceFrame)hint=sequenceHint(boss);
    else if(game.effects.some(f=>f.type==='danger'&&f.ownerId===boss.id&&!f.fired)){const warning=game.effects.find(f=>f.type==='danger'&&f.ownerId===boss.id&&!f.fired);hint=(warning.attack==='earthfall'?'沉砾落石 · ':'震荡蓄力 · ')+Math.max(0,warning.life-.25).toFixed(1)+'秒 · 离开预警圈';}
    else if(cast){const m=cast.move;hint=cast.age<m.telegraphSec?m.name+' · '+m.cueDodge:cast.age<m.telegraphSec+m.activeSec?'攻击中 · 避开判定区域':'恢复空窗 · 可以反击';}
    if(boss.wards?.length)hint=boss.wards.map(w=>w.name).join('、')+'已生效 · '+hint;
    ctx.font='11px Microsoft YaHei';ctx.fillStyle='#c8d4bc';ctx.fillText(hint,x+w/2,y+29);ctx.restore();
  }
  if(p.hurtFlash>0){ctx.strokeStyle=`rgba(239,112,91,${p.hurtFlash*2})`;ctx.lineWidth=10;ctx.strokeRect(5,5,950,590);}
}
