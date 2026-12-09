import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave,sanitizeSave,buyTalent} from '../src/core.js';
import {soundCue,SoundLimiter} from '../src/sound.js';
test('advanced talents require parent, charge once and migrate old saves',()=>{
 const s=emptySave();s.currency=30;assert.equal(buyTalent(s,'dashguard'),false);assert.equal(s.currency,30);
 assert.ok(buyTalent(s,'insight'));assert.ok(buyTalent(s,'dashguard'));assert.equal(s.currency,18);assert.equal(buyTalent(s,'dashguard'),false);
 assert.equal(sanitizeSave(JSON.parse(JSON.stringify(s))).talents.dashguard,true);
 assert.equal(sanitizeSave({version:1,stats:{},talents:{revive:true}}).talents.supplies,false);
});
test('supplies and dash guard apply while daily ignores all permanent growth',()=>{
 const s=emptySave();s.talents.supplies=true;s.talents.dashguard=true;
 const g=new Game(s);assert.equal(g.player.betel,2);assert.equal(g.player.smoke,2);g.dash();assert.equal(g.player.shield,8);
 g.player.dashCd=0;g.player.shield=40;g.player.shieldTime=6;g.dash();assert.equal(g.player.shield,40);assert.equal(g.player.shieldTime,6);
 const daily=new Game(s,()=>.5,{daily:{element:'fire',lucky:null}});assert.equal(daily.player.betel,1);daily.dash();assert.equal(daily.player.shield,0);
});
test('kill and upgrade recovery are capped and trigger once',()=>{
 const s=emptySave();s.talents.siphon=true;s.talents.recovery=true;const g=new Game(s);g.player.mp=10;g.player.hp=50;
 for(let i=0;i<5;i++){const e=g.spawn('cell');e.hp=0;}g.cleanDead();assert.equal(g.player.mp,14);g.cleanDead();assert.equal(g.player.mp,14);
 g.grantUpgrade();g.choices=[{id:'test',apply:()=>{}}];assert.ok(g.choose('test'));assert.equal(g.player.hp,58);assert.equal(g.choose('test'),false);
 g.player.mp=69;for(let i=0;i<5;i++){const e=g.spawn('cell');e.hp=0;}g.cleanDead();assert.equal(g.player.mp,70);
});
test('sound bursts are rate limited independently, with distinct weapon voices',()=>{
 const limiter=new SoundLimiter();assert.ok(limiter.allow('hit',1));assert.equal(limiter.allow('hit',1.02),false);assert.ok(limiter.allow('pickup',1.02));assert.ok(limiter.allow('hit',1.1));
 const cues=['sword','blade','spear','bow','whisk','dual'].map(weapon=>JSON.stringify(soundCue({type:'hit',weapon})));assert.equal(new Set(cues).size,6);
 assert.equal(soundCue({type:'unknown'}).length,0);assert.equal(soundCue({type:'hit',weapon:'bow',critical:true}).length,2);
});
