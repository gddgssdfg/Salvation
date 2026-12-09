import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, emptySave } from '../src/core.js';
import { updateSpleenCaster } from '../src/spleen-combat.js';

test('脾境地标从出生点连通，三个独立奇遇可走完选择和结算', () => {
  const g = new Game(emptySave(), () => .5, {chapter:'spleen'});
  assert.equal(g.chapter.id, 'spleen');
  const flow = g.chapter.createFlow(g.player);
  for (const l of g.landmarks) {
    assert.ok(g.chapter.canOccupy(l.x,l.y,12));
    assert.ok(flow[g.chapter.tileAt(l.x,l.y)] >= 0);
  }
  const events = g.landmarks.filter(l=>l.kind === 'encounter');
  assert.equal(new Set(events.map(l=>l.event.id)).size,3);
  for (const l of events) {
    assert.match(l.event.id,/^spleen_event_/);
    Object.assign(g.player,{x:l.x,y:l.y});
    assert.ok(g.interact());
    assert.ok(g.chooseEncounter('accept'));
    assert.ok(g.closeEncounter());
    assert.equal(g.chooseEncounter('accept'),false);
  }
});

test('落石依次锁定当前位置，精英一击、首领两击、半血后三击', () => {
  for (const [kind, hp, expected] of [['elite',1,1],['boss',1,2],['boss',.4,3]]) {
    const g = new Game(emptySave(), () => .5, {chapter:'spleen'});
    const e = g.spawn(kind);
    Object.assign(e,{x:1450,y:1500,hp:e.maxHp*hp,fallTimer:0});
    Object.assign(g.player,{x:1550,y:1500});
    for(let i=0;i<40;i++) {
      g.player.x+=1;
      updateSpleenCaster(g,e,.05);
    }
    const marks=g.effects.filter(f=>f.attack==='earthfall');
    assert.equal(marks.length,expected);
    assert.equal(marks[0].x,1551);
    assert.ok(marks.every((f,i)=>i===0 || f.x>marks[i-1].x));
  }
});