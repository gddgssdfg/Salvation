import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bossCue, BOSS_CUE_CHAPTERS } from '../src/boss-cues.js';
import { createChapter } from '../src/chapters.js';

const CHAPTERS = ['lung', 'liver', 'heart', 'spleen', 'kidney'];
const WAVES = ['sine', 'square', 'sawtooth', 'triangle'];
const BOSS = { type: 'boss', kind: 'boss' };

function total(cue) {
  return Math.max(...cue.map((note) => note[2] + note[1]));
}

test('五章标识与主工程一致，首领现身都有音', () => {
  assert.deepEqual(BOSS_CUE_CHAPTERS, CHAPTERS);
  for (const chapter of CHAPTERS) {
    assert.equal(createChapter(chapter).id, chapter, `${chapter} 章节标识不一致`);
    const cue = bossCue(chapter, BOSS);
    assert.ok(cue.length >= 1 && cue.length <= 3, `${chapter} 首领音数量 ${cue.length}`);
  }
});

test('五章首领动机互不串用', () => {
  const signatures = new Set();
  for (const chapter of CHAPTERS) {
    const cue = bossCue(chapter, BOSS);
    const signature = JSON.stringify(cue);
    signatures.add(signature);
    assert.equal(bossCue(chapter, { type: 'boss', kind: 'elite' }).length, 0, `${chapter} 精英误用首领音`);
  }
  assert.equal(signatures.size, 5);
});

test('音符、时长、音量与波形合法', () => {
  const all = [];
  for (const chapter of CHAPTERS) {
    all.push(['boss', bossCue(chapter, BOSS)]);
    for (const kind of Object.keys({ heartbeat: 1, earthfall: 1, flood: 1, ebb: 1, boss: 1 })) {
      const cue = bossCue(chapter, { type: 'enemyWarning', kind });
      if (cue.length) all.push([`${chapter}:${kind}`, cue]);
    }
  }
  for (const [name, cue] of all) {
    assert.ok(cue.length >= 1 && cue.length <= 3, `${name} 音符数 ${cue.length}`);
    assert.ok(total(cue) <= 0.65, `${name} 总时长 ${total(cue)}`);
    for (const note of cue) {
      assert.equal(note.length, 6, `${name} 元组长度`);
      assert.ok(Number.isInteger(note[0]) && note[0] >= 0 && note[0] <= 4, `${name} 音高`);
      assert.ok(note[1] > 0 && note[1] <= 0.4, `${name} 单音时长`);
      assert.ok(note[2] >= 0, `${name} 延迟`);
      assert.ok([0.5, 1, 2].includes(note[3]), `${name} 八度`);
      assert.ok(note[4] >= 0.01 && note[4] <= 0.04, `${name} 音量`);
      assert.ok(WAVES.includes(note[5]), `${name} 波形`);
    }
  }
});

test('实际已有预警事件映射：肝/心/脾/肾', () => {
  assert.ok(bossCue('liver', { type: 'enemyWarning', kind: 'boss' }).length > 0);
  assert.ok(bossCue('heart', { type: 'enemyWarning', kind: 'heartbeat' }).length > 0);
  assert.ok(bossCue('spleen', { type: 'enemyWarning', kind: 'earthfall' }).length > 0);
  const flood = bossCue('kidney', { type: 'enemyWarning', kind: 'flood' });
  const ebb = bossCue('kidney', { type: 'enemyWarning', kind: 'ebb' });
  assert.ok(flood.length > 0 && ebb.length > 0);
  assert.notDeepEqual(flood, ebb);
  assert.equal(flood[0][0], 1, '涨潮应从较低音起');
  assert.equal(flood.at(-1)[0], 4, '涨潮应上行');
  assert.equal(ebb[0][0], 4, '退潮应从较高音起');
  assert.equal(ebb.at(-1)[0], 1, '退潮应下行');
});

test('错章、未知事件、普通敌人、未知 kind 返回空', () => {
  assert.deepEqual(bossCue('lung', { type: 'enemyWarning', kind: 'heartbeat' }), []);
  assert.deepEqual(bossCue('heart', { type: 'enemyWarning', kind: 'earthfall' }), []);
  assert.deepEqual(bossCue('liver', { type: 'enemyWarning', kind: 'flood' }), []);
  assert.deepEqual(bossCue('kidney', { type: 'enemyWarning', kind: 'boss' }), []);
  assert.ok(bossCue('spleen', BOSS).length > 0);
  assert.deepEqual(bossCue('spleen', { type: 'boss', kind: 'elite' }), []);
  assert.deepEqual(bossCue('spleen', { type: 'hit', kind: 'boss' }), []);
  assert.deepEqual(bossCue('unknown', BOSS), []);
  assert.deepEqual(bossCue('lung', null), []);
  assert.deepEqual(bossCue('lung', {}), []);
});

test('返回数组是副本，调用方修改不污染下一次', () => {
  const first = bossCue('heart', BOSS);
  const before = JSON.stringify(first);
  first[0][0] = 4;
  first.push([4, 0.1, 0, 1, 0.02, 'sine']);
  assert.equal(JSON.stringify(bossCue('heart', BOSS)), before);
});

test('源码不访问 DOM、随机数或网络', () => {
  const source = readFileSync(new URL('../src/boss-cues.js', import.meta.url), 'utf8');
  for (const token of ['document', 'window', 'localStorage', 'Math.random', 'fetch(', 'AudioContext']) {
    assert.equal(source.includes(token), false, `源码包含 ${token}`);
  }
});
