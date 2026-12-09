import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave,ELEMENTS} from '../src/core.js';
import {bossCue} from '../src/boss-cues.js';
import {soundCue,SoundLimiter} from '../src/sound.js';

test('五章首领真实起手有专属提示音，伤害发生在末音结束以后',()=>{
  for(const [chapter,kind] of Object.entries({lung:'lungPulse',liver:'boss',heart:'heartbeat',spleen:'earthfall',kidney:'flood'})){
    const g=new Game(emptySave(),()=>.5,{chapter});
    g.spawnClock=999;
    const e=g.spawn('boss');
    const p=g.player;
    const offset=[100,-100].find(dx=>g.chapter.clearPath(p,{x:p.x+dx,y:p.y},e.radius));
    assert.ok(offset,chapter);
    Object.assign(e,{x:p.x+offset,y:p.y,speed:0,warmup:0,pulse:0,sequenceCooldown:0,fallTimer:0});
    let start=null,notes;
    const initial=p.hp;
    for(let i=0;i<65 && p.hp===initial;i++){
      g.update(.05);
      for(const ev of g.events.splice(0)){
        if(start===null && ev.type==='enemyWarning' && ev.kind===kind){
          assert.equal(ev.caster,'boss');
          start=g.time;
          notes=soundCue(ev,chapter);
          assert.deepEqual(notes,bossCue(chapter,ev));
          assert.ok(notes.length>0);
        }
      }
    }
    assert.notEqual(start,null,chapter);
    assert.ok(p.hp<initial,chapter+' expected hit');
    assert.ok(g.time-start>Math.max(...notes.map(n=>n[1]+n[2])),chapter);
  }
});

test('同帧普通预警不能吞掉首领预警，同组重复提示仍限流',()=>{
  const limiter=new SoundLimiter();
  const boss={type:'enemyWarning',kind:'ring',caster:'boss'};
  assert.ok(limiter.allowEvent({type:'enemyWarning',kind:'spore'},4));
  assert.ok(limiter.allowEvent(boss,4));
  assert.equal(limiter.allowEvent(boss,4.1),false);
  assert.ok(limiter.allowEvent(boss,4.35));
  assert.deepEqual(bossCue('lung',{type:'enemyWarning',kind:'constructor'}),[]);
});

test('附魔命中保留武器音色，五行按宫商角徵羽依次发声',()=>{
 const g=new Game(),e=g.spawn('tank');
 const dry=soundCue({type:'hit',weapon:'sword'})[0];
 for(const [i,element] of ELEMENTS.entries()){
   g.player.element=element.id;
   g.hit(e,1);
   const event=g.events.splice(0).find(v=>v.type==='hit');
   const [note]=soundCue(event,g.chapter.id);
   assert.equal(note[0],i);
   assert.deepEqual(note.slice(1),dry.slice(1));
 }
});
