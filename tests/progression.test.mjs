import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave,sanitizeSave} from '../src/core.js';
import {buyForge,cleanForge,FORGE_COSTS} from '../src/progression.js';
import {WEAPONS} from '../src/weapons.js';
import {seededRandom} from '../src/daily.js';
test('forge validates purchases, caps ranks and preserves old saves',()=>{
 const s=emptySave();s.currency=16;assert.equal(buyForge(s,'__proto__'),false);
 for(let i=0;i<3;i++){assert.ok(buyForge(s,'bow'));assert.equal(s.forge.bow,i+1);}assert.equal(s.currency,0);assert.equal(buyForge(s,'bow'),false);assert.equal(buyForge(s,'sword'),false);
 const old=sanitizeSave({version:1,currency:9,stats:{strength:2},talents:{revive:true}});assert.equal(old.currency,9);assert.equal(old.stats.strength,2);assert.equal(old.talents.revive,true);assert.equal(old.forge.bow,0);
 assert.deepEqual(cleanForge({sword:999,blade:-1,spear:NaN,bow:'3',whisk:1.5}),{sword:3,blade:0,spear:0,bow:0,whisk:0,dual:0});
 assert.equal(sanitizeSave(JSON.parse(JSON.stringify(s))).forge.bow,3);
});
for(const weapon of WEAPONS)test(weapon.id+' forge is weapon-specific, immutable per run, excluded from daily',()=>{
 const s=emptySave();s.currency=16;const previous=new Game(s,()=>.5,{weapon:weapon.id});
 for(let i=0;i<3;i++)assert.ok(buyForge(s,weapon.id));
 const g=new Game(s,()=>.5,{weapon:weapon.id}),p=g.player;assert.equal(p.damage,weapon.damage*1.18);assert.equal(previous.player.damage,weapon.damage);
 if(weapon.id==='sword')assert.equal(p.swords,3);
 if(weapon.id==='blade')assert.equal(p.armor,2);
 if(weapon.id==='spear')assert.equal(p.range,225);
 if(weapon.id==='bow'){assert.equal(p.boltPierce,2);const e=g.spawn('tank');Object.assign(e,{x:p.x+100,y:p.y,warmup:0});g.autoAttack(1);assert.equal(g.projectiles[0].pierce,2);}
 if(weapon.id==='whisk')assert.equal(p.regen,3.6);
 if(weapon.id==='dual'){g.dash();assert.equal(p.dashCd,2.3);}
 const daily=new Game(s,()=>.5,{weapon:weapon.id,daily:{element:'wood',lucky:null}});assert.equal(daily.player.damage,weapon.damage);assert.equal(daily.meta.forge[weapon.id],0);
 const other=WEAPONS.find(w=>w.id!==weapon.id);assert.equal(new Game(s,()=>.5,{weapon:other.id}).player.damage,other.damage);
});
test('reroll changes all offers once without granting growth, spending money or advancing time',()=>{
 const s=emptySave();s.currency=20;const g=new Game(s,seededRandom('reroll'));assert.equal(g.reroll(),false);g.grantUpgrade();g.grantUpgrade();
 const previous=new Set(g.choices.map(c=>c.id)),hp=g.player.hp,xp=g.xp,level=g.level;
 assert.ok(g.reroll());assert.equal(g.rerolls,0);assert.ok(g.choices.every(c=>!previous.has(c.id)));assert.equal(new Set(g.choices.map(c=>c.id)).size,3);
 assert.equal(g.phase,'upgrade');assert.equal(g.pendingUpgrades,1);assert.equal(g.time,0);assert.equal(g.xp,xp);assert.equal(g.level,level);assert.equal(g.player.hp,hp);assert.equal(g.meta.currency,20);assert.equal(g.buildHistory.length,0);assert.equal(g.reroll(),false);
 const choice=g.choices[0];assert.ok(g.choose(choice.id));assert.equal(g.buildHistory[0].title,choice.title);assert.equal(g.phase,'upgrade');assert.equal(g.pendingUpgrades,0);
});
test('insight gives an extra reroll only in normal runs, seeded rerolls repeat',()=>{
 const s=emptySave();s.talents.insight=true;assert.equal(new Game(s).rerolls,2);assert.equal(new Game(s,()=>.5,{daily:{element:'wood',lucky:null}}).rerolls,1);
 const runs=[new Game(s,seededRandom('same')),new Game(s,seededRandom('same'))];for(const g of runs){g.grantUpgrade();g.reroll();}assert.deepEqual(runs[0].choices.map(c=>c.id),runs[1].choices.map(c=>c.id));
});
