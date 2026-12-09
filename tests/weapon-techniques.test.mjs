import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,emptySave} from '../src/core.js';
import {TECHNIQUES} from '../src/weapon-techniques.js';

function battle(weapon,options={}){
  const save=emptySave();
  save.completedCycles=1;
  const g=new Game(save,()=>.5,{weapon,...options});
  g.spawnClock=999;
  return g;
}
function levelUp(g){g.xp=g.nextXp;g.checkLevel();}
function offer(g){
  levelUp(g);
  assert.equal(g.level,2);
  assert.ok(g.choices.every(c=>!c.technique));
  g.choose(g.choices[0].id);
  levelUp(g);
  assert.equal(g.level,3);
}
function train(weapon,id,options){
  const g=battle(weapon,options);
  offer(g);
  assert.ok(g.choose(id));
  return g;
}
function target(g,x,y=0){
  const e=g.spawn('tank');
  Object.assign(e,{x:g.player.x+x,y:g.player.y+y,radius:2,warmup:0,speed:0,hp:10000,maxHp:10000});
  assert.ok(g.chapter.clearPath(g.player,e));
  return e;
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' versus '+b);

for(const [weapon,pair] of Object.entries(TECHNIQUES)){
  test(weapon+' offers both routes at level three; a pick closes the other for this run',()=>{
    const g=battle(weapon);
    offer(g);
    assert.equal(g.choices.length,3);
    assert.deepEqual(g.choices.filter(c=>c.technique).map(c=>c.id),pair.map(t=>t.id));
    assert.ok(g.choose(pair[1].id));
    assert.equal(g.technique,pair[1]);
    assert.ok(!g.upgradePool().some(c=>c.technique));
    assert.equal(battle(weapon).technique,null);
  });
}
test('deferral, reroll and daily isolation',()=>{
  const g=battle('sword');
  offer(g);assert.ok(g.choose(g.choices[2].id));
  assert.equal(g.technique,null);
  assert.equal(g.upgradePool().filter(c=>c.technique).length,2);
  const rerolled=battle('blade');
  offer(rerolled);assert.ok(rerolled.reroll());
  assert.ok(rerolled.choices.every(c=>!c.technique));
  const daily=battle('sword',{daily:{element:'earth',lucky:null}});
  offer(daily);assert.ok(daily.upgradePool().every(c=>!c.technique));
});
test('sword routes change the main orbit only, dual dash bonus expires during play',()=>{
  for(const [id,multiplier,power] of [['inner-orbit',.75,1.25],['outer-orbit',1.25,.9]]){
    const g=train('sword',id,{offhand:'sword'}),blades=g.swords();
    near(Math.hypot(blades[0].x-g.player.x,blades[0].y-g.player.y),g.player.range*multiplier);
    const off=blades.find(b=>b.offhand);
    near(Math.hypot(off.x-g.player.x,off.y-g.player.y),g.offhandStats.range);
    near(g.mainAttackDamage(),g.player.damage*power);
  }
  const g=train('dual','dash-cut'),damage=g.player.damage;
  assert.ok(g.dash());near(g.mainAttackDamage(),damage*1.5);
  for(let i=0;i<75;i++)g.update(1/60);
  near(g.mainAttackDamage(),damage);
  assert.equal(g.dash(),false);near(g.mainAttackDamage(),damage);
  const close=train('dual','close-cut');
  near(close.mainAttackRange(),close.player.range*.82);near(close.mainAttackDamage(),close.player.damage*1.22);
});
test('blade and spear decide which flanking targets take actual damage',()=>{
  for(const [id,sideHit,power] of [['wide-cleave',true,.88],['heavy-cleave',false,1.3]]){
    const g=train('blade',id),front=target(g,30),side=target(g,45,76);
    g.autoAttack(2);near(10000-front.hp,g.player.damage*power);assert.equal(side.hp<10000,sideHit);
  }
  for(const [id,sideHit,farHit] of [['broad-thrust',true,false],['long-thrust',false,true]]){
    const g=train('spear',id);target(g,30);
    const side=target(g,75,35),far=target(g,220);
    g.autoAttack(2);assert.equal(side.hp<10000,sideHit);assert.equal(far.hp<10000,farHit);
  }
});
test('bow routes affect main auto arrows; offhand and manual volleys keep their own values',()=>{
  for(const [id,pierce,power,interval] of [['piercing-arrow',2,.85,1],['heavy-arrow',1,1.35,1.25]]){
    const g=train('bow',id,{offhand:'bow'});target(g,60);g.autoAttack(2);
    const primary=g.projectiles.find(b=>!b.offhand),off=g.projectiles.find(b=>b.offhand);
    assert.equal(primary.pierce,pierce);near(primary.damage,g.player.damage*power);
    near(g.attackClock,g.weapon.interval*interval/(g.player.orbitSpeed/g.weapon.speed));
    assert.equal(off.pierce,1);near(off.damage,g.offhandStats.damage);
    g.projectiles=[];assert.ok(g.skill(0));assert.ok(g.projectiles.every(b=>b.pierce===1));
  }
});
test('whisk trades reach against actual slow duration',()=>{
  for(const [id,duration,farHit] of [['binding-sweep',2.4,false],['far-sweep',.7,true]]){
    const g=train('whisk',id),front=target(g,30),far=target(g,220);
    g.autoAttack(2);near(front.slowTime,duration);assert.equal(far.hp<10000,farHit);
  }
});
