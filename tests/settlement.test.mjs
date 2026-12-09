// 确认缺陷的期望行为测试（回归候选）。
// 任务书要求：这些用例按「正确行为」编写，不迁就当前实现；因此在修复前本文件会以非零码退出，
// 具体表现与定位见 reports/问题清单.md（QA-001）。
//
// 复现：node --test --test-isolation=none tests/regression-candidates.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, emptySave } from '../src/core.js';

// 把指定顺序的尸体放进同一帧，再统一清理——模拟「同一帧内多具尸体死亡」。
const settleInOneFrame = (kinds) => {
  const g = new Game(emptySave(), () => 0.5);
  for (const kind of kinds) {
    const e = g.spawn(kind);
    e.warmup = 0;
    e.hp = 0;
  }
  g.cleanDead();
  return g;
};

const permutations = (items) => {
  if (items.length <= 1) return [items];
  const out = [];
  for (let i = 0; i < items.length; i++) {
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const tail of permutations(rest)) out.push([items[i], ...tail]);
  }
  return out;
};

test('QA-001 同一帧击败两个精英与 Boss：结算结果不得随敌人数组顺序变化', () => {
  const expectedKills = 3;
  // 2 精英 + 1 Boss 都计入 bossesKilled(=3)，击杀 3 不足以换 1 点生机(floor(3/18)=0)，
  // 胜利 +5，合计应为 3*2 + 5 = 11。
  const expectedReward = 3 * 2 + 5;
  const results = permutations(['elite', 'elite', 'boss']).map((order) => {
    const g = settleInOneFrame(order);
    return { order: order.join('->'), reward: g.lastResult.reward, kills: g.lastResult.kills, gameKills: g.kills };
  });
  for (const r of results) {
    assert.equal(r.kills, expectedKills, `${r.order}：结算击杀数应为 ${expectedKills}（实际 ${r.kills}）`);
    assert.equal(r.reward, expectedReward, `${r.order}：结算奖励应为 ${expectedReward}（实际 ${r.reward}）`);
  }
  assert.deepEqual(
    results.map((r) => r.reward),
    results.map(() => expectedReward),
    '6 种顺序的奖励必须完全一致',
  );
});

test('QA-001b 结算结果与最终计数保持一致（Boss 之后处理的尸体也要计入）', () => {
  for (const order of [['boss', 'elite'], ['elite', 'boss']]) {
    const g = settleInOneFrame(order);
    assert.equal(
      g.lastResult.kills,
      g.kills,
      `${order.join('->')}：lastResult.kills 应等于最终 kills（实际 ${g.lastResult.kills} vs ${g.kills}）`,
    );
    assert.equal(
      g.lastResult.reward,
      Math.floor(g.kills / 18) + g.bossesKilled * 2 + g.secretsCompleted * 2 + g.dailyReward + 5,
      `${order.join('->')}：奖励应与最终计数一致（实际 ${g.lastResult.reward}）`,
    );
  }
});
