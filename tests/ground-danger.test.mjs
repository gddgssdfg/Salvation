import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../src/core.js';
import {firstThreateningMark,markReach} from '../src/ground-danger.js';

function arena(){
  const g=new Game(undefined,()=>.5);
  g.spawnClock=999;
  return g;
}
function place(g,offset,life=.26){
  const mark={type:'danger',attack:'spore',x:g.player.x+offset,y:g.player.y,radius:58,
    sourceX:g.player.x,sourceY:g.player.y,life,maxLife:1.15,damage:12,fired:false};
  g.effects.push(mark);
  return mark;
}
test('telegraph outline includes the player collision allowance and matches actual HP loss',()=>{
  for(const [offset,hit] of [[58,true],[65.9,true],[66,false],[70,false]]){
    const g=arena(),mark=place(g,offset),hp=g.player.hp;
    assert.equal(markReach(mark),66);
    assert.equal(firstThreateningMark(g),hit?mark:null);
    g.update(.02);
    assert.equal(hp-g.player.hp,hit?12:0);
    assert.equal(firstThreateningMark(g),null);
  }
});
test('the earliest unresolved mark at the player wins; leaving all marks clears the alert',()=>{
  const g=arena();place(g,90,.27);const later=place(g,0,.8),early=place(g,12,.4);
  assert.equal(firstThreateningMark(g),early);
  early.fired=true;
  assert.equal(firstThreateningMark(g),later);
  g.player.x+=300;
  assert.equal(firstThreateningMark(g),null);
});
test('an obstructed spore neither warns at the player nor deals damage',()=>{
  const g=arena(),hp=g.player.hp;
  g.chapter={...g.chapter,clearPath:()=>false};
  place(g,0);
  assert.equal(firstThreateningMark(g),null);
  g.update(.02);assert.equal(g.player.hp,hp);
});