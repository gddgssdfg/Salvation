import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, emptySave, sanitizeSave, buyStat, elementsFor } from '../src/core.js';
import { SPAWN, TIMING, canOccupy } from '../src/world.js';
const advance = (game, seconds, input = {}) => { for (let i = 0; i < seconds * 60; i++) game.update(1 / 60, input); };
test('corrupt saves are bounded and unknown versions reset', () => {
  const save = sanitizeSave({ version: 1, currency: -3, stats: { strength: 1e9, spirit: NaN }, runs: 2, wins: 99 });
  assert.equal(save.currency, 0); assert.equal(save.stats.strength, 100); assert.equal(save.stats.spirit, 0); assert.equal(save.wins, 2);
  assert.deepEqual(sanitizeSave({ version: 2, currency: 900 }), emptySave());
});
test('hospital purchase spends once, affects adjacent elements and next run', () => {
  const save = emptySave(); save.currency = 1;
  assert.equal(buyStat(save, 'strength'), true); assert.equal(buyStat(save, 'strength'), false);
  assert.equal(buyStat(save, '__proto__'), false);
  assert.equal(elementsFor(save.stats).earth, .5); assert.equal(elementsFor(save.stats).fire, .5);
  assert.equal(elementsFor(save.stats).water, 0); assert.equal(new Game(save).player.damage, 34);
});
test('movement normalizes diagonals, stays inside bounds; pause freezes time', () => {
  const straight = new Game(), diagonal = new Game();
  advance(straight, .5, { right: true }); advance(diagonal, .5, { right: true, down: true });
  assert.ok(Math.abs((straight.player.x - SPAWN.x) - Math.hypot(diagonal.player.x - SPAWN.x, diagonal.player.y - SPAWN.y)) < .001);
  straight.spawnClock = 999; straight.player.invuln = 999; advance(straight, 10, { right: true }); assert.ok(canOccupy(straight.player.x, straight.player.y, 12));
  assert.ok(straight.player.x < 1500, 'stops at the lung edge, not at the viewport edge');
  straight.phase = 'paused'; const t = straight.time; advance(straight, 3); assert.equal(straight.time, t);
});
test('skill requires mana and cooldown, damages targets and cannot fire in upgrade', () => {
  const g = new Game(emptySave(), () => .5), e = g.spawn('tank'); e.x = g.player.x + 25; e.y = g.player.y;e.warmup=0;
  assert.equal(g.skill(), true); assert.equal(g.player.mp, 50); assert.equal(e.hp, 10); assert.equal(g.skill(), false);
  g.player.skillCd = 0; g.player.mp = 19; assert.equal(g.skill(), false);
  g.player.mp = 60; g.grantUpgrade(); assert.equal(g.skill(), false);
});
test('experience opens three unique choices, combat freezes until selection', () => {
  const g = new Game(emptySave(), () => .4); g.xp = 50; g.checkLevel();
  assert.equal(g.phase, 'upgrade'); assert.equal(new Set(g.choices.map(c => c.id)).size, 3);
  const time = g.time; advance(g, 2); assert.equal(g.time, time); assert.equal(g.choose('missing'), false);
  g.choose(g.choices[0].id); assert.equal(g.level, 3); assert.equal(g.phase, 'upgrade');
});
test('elite grants enchant and upgrade; boss victory settles only once', () => {
  const g = new Game(emptySave(), () => .2); const e = g.spawn('elite'); e.hp = 0; g.cleanDead();
  assert.equal(g.phase, 'upgrade'); assert.equal(g.player.element, 'metal'); assert.equal(g.bossesKilled, 1);
  g.choose(g.choices[0].id); const boss = g.spawn('boss'); boss.hp = 0; g.cleanDead();
  assert.equal(g.phase, 'ended'); assert.equal(g.lastResult.win, true); assert.equal(g.lastResult.reward, 9);
  const events = g.events.filter(e => e.type === 'end').length; g.finish(false); assert.equal(g.events.filter(e => e.type === 'end').length, events);
});
test('lethal contact ends run, invulnerability prevents rapid damage; abandoning yields zero', () => {
  const g = new Game(); g.hurt(10); g.hurt(10); assert.equal(g.player.hp, 90);
  g.player.invuln = 0; g.hurt(999); assert.equal(g.player.hp, 0); assert.equal(g.lastResult.win, false);
  const other = new Game(); other.kills = 100; assert.equal(other.finish(false, true).reward, 0);
});
test('scheduled bosses spawn once and time limit terminates a run', () => {
  const g = new Game(emptySave(), () => .5); g.player.invuln = 9999; g.time = TIMING.boss - .01;
  g.update(.02); assert.equal(g.enemies.filter(e => e.kind === 'boss').length, 1);
  advance(g, 1); assert.equal(g.enemies.filter(e => e.kind === 'boss').length, 1);
  g.time = TIMING.end - .01; g.update(.02); assert.equal(g.phase, 'ended');
});
test('extended deterministic run maintains finite state and handles upgrade queue', () => {
  const g = new Game(emptySave(), () => .42); g.player.invuln = 9999;
  for (let i = 0; i < (TIMING.end + 10) * 60 && g.phase !== 'ended'; i++) {
    if (g.phase === 'upgrade') g.choose(g.choices[0].id);
    if(g.phase==='medicine')g.chooseMedicine('safe');
    g.update(1 / 60, { right: Math.sin(i / 100) > 0, left: Math.sin(i / 100) <= 0, up: Math.cos(i / 100) > 0, down: Math.cos(i / 100) <= 0 });
    if (i % 90 === 0) g.skill();
    assert.ok(Number.isFinite(g.player.hp)); assert.ok(g.enemies.length <= 149); assert.ok(canOccupy(g.player.x,g.player.y));
  }
  assert.equal(g.phase, 'ended'); assert.ok(g.kills > 0);
});
test('opening encounter reaches first upgrade before surrounding a new player', () => {
  let n = 12;
  const g = new Game(undefined, () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; });
  for (let i = 0; i < 1800 && g.phase === 'playing'; i++) g.update(1 / 60);
  assert.equal(g.phase, 'upgrade'); assert.equal(g.level, 2); assert.ok(g.player.hp > 0);
});
