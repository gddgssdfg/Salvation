import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawEncounterIcon, ENCOUNTER_ICON_KEYS } from '../src/encounter-icons.js';

class FakeCtx {
  constructor() {
    this.stack = [];
    this.depth = 0;
    this.maxDepth = 0;
    this.tx = 0;
    this.ty = 0;
    this.scaleValue = 1;
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.calls = [];
    this.rects = [];
    this.textCalls = 0;
  }
  save() {
    this.stack.push({ tx: this.tx, ty: this.ty, scaleValue: this.scaleValue, globalAlpha: this.globalAlpha, fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
    this.depth += 1; this.maxDepth = Math.max(this.maxDepth, this.depth);
  }
  restore() {
    if (!this.stack.length) throw new Error('restore without save');
    Object.assign(this, this.stack.pop()); this.depth -= 1;
  }
  translate(x, y) { this.tx = x; this.ty = y; this.calls.push({ op: 'translate', x, y }); }
  scale(x, y) { this.scaleValue *= x; this.calls.push({ op: 'scale', x, y }); }
  fillRect(x, y, w, h) {
    const call = {
      op: 'rect',
      local: { x, y, w, h },
      x: this.tx + x * this.scaleValue,
      y: this.ty + y * this.scaleValue,
      w: w * this.scaleValue,
      h: h * this.scaleValue,
      color: this.fillStyle
    };
    this.calls.push(call); this.rects.push(call);
  }
  fillText() { this.textCalls += 1; throw new Error('text is not allowed'); }
}

function render(key, { x = 100, y = 200, scale = 1 } = {}) {
  const ctx = new FakeCtx();
  const result = drawEncounterIcon(ctx, key, x, y, scale);
  return { ctx, result };
}

test('六个 key 已知，未知 key 返回 false 且不落笔', () => {
  assert.deepEqual(ENCOUNTER_ICON_KEYS, ['spring', 'record', 'herb', 'shrine', 'relic', 'gate']);
  for (const key of ENCOUNTER_ICON_KEYS) {
    const { ctx, result } = render(key);
    assert.equal(result, true, `${key} 应返回 true`);
    assert.ok(ctx.rects.length > 0, `${key} 没有绘制`);
  }
  const unknown = render('unknown');
  assert.equal(unknown.result, false);
  assert.equal(unknown.ctx.calls.length, 0);
  assert.equal(unknown.ctx.depth, 0);
});

test('24×24 内留白至少 1 像素，坐标与颜色数合法', () => {
  for (const key of ENCOUNTER_ICON_KEYS) {
    const { ctx } = render(key);
    const colors = new Set(ctx.rects.map((rect) => rect.color));
    assert.ok(colors.size >= 4 && colors.size <= 7, `${key} 颜色数 ${colors.size}`);
    for (const rect of ctx.rects) {
      const { x, y, w, h } = rect.local;
      assert.ok(Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(w) && Number.isInteger(h), `${key} 坐标非整数`);
      assert.ok(x >= 1 && y >= 1, `${key} 左上留白不足 ${x},${y}`);
      assert.ok(x + w <= 23 && y + h <= 23, `${key} 右下越界 ${x + w},${y + h}`);
    }
  }
});

test('六枚轮廓/结构可区分，不是换色方盒', () => {
  const signatures = new Set();
  for (const key of ENCOUNTER_ICON_KEYS) {
    const { ctx } = render(key);
    const signature = ctx.rects.map((rect) => `${rect.local.x},${rect.local.y},${rect.local.w},${rect.local.h},${rect.color}`).join('|');
    signatures.add(signature);
    assert.ok(ctx.rects.length >= 8, `${key} 矩形过少，轮廓不足`);
  }
  assert.equal(signatures.size, 6);
});

test('scale 1 / 2 / 4 正确缩放，非法 scale 回退 1', () => {
  for (const key of ENCOUNTER_ICON_KEYS) {
    for (const scale of [1, 2, 4]) {
      const { ctx } = render(key, { x: 100, y: 200, scale });
      for (const rect of ctx.rects) {
        assert.equal(rect.x, 100 + rect.local.x * scale, `${key} scale=${scale} x`);
        assert.equal(rect.y, 200 + rect.local.y * scale, `${key} scale=${scale} y`);
        assert.equal(rect.w, rect.local.w * scale);
        assert.equal(rect.h, rect.local.h * scale);
        assert.ok(rect.x + rect.w <= 100 + 24 * scale, `${key} scale=${scale} 横向越界`);
        assert.ok(rect.y + rect.h <= 200 + 24 * scale, `${key} scale=${scale} 纵向越界`);
      }
    }
    for (const bad of [0, -1, 1.5, Number.NaN]) {
      const badCtx = render(key, { scale: bad }).ctx;
      const one = render(key, { scale: 1 }).ctx;
      assert.deepEqual(badCtx.rects.map((rect) => [rect.local.x, rect.local.y, rect.local.w, rect.local.h]), one.rects.map((rect) => [rect.local.x, rect.local.y, rect.local.w, rect.local.h]), `${key} 非法 scale ${bad} 未回退`);
    }
  }
});

test('save/restore 完整恢复平移、缩放与样式', () => {
  for (const key of [...ENCOUNTER_ICON_KEYS, 'unknown']) {
    const { ctx } = render(key, { scale: 4 });
    assert.equal(ctx.depth, 0);
    assert.equal(ctx.stack.length, 0);
    assert.equal(ctx.maxDepth, key === 'unknown' ? 0 : 1);
    assert.equal(ctx.tx, 0);
    assert.equal(ctx.ty, 0);
    assert.equal(ctx.scaleValue, 1);
    assert.equal(ctx.globalAlpha, 1);
    assert.equal(ctx.fillStyle, '#000000');
    assert.equal(ctx.strokeStyle, '#000000');
    assert.equal(ctx.lineWidth, 1);
    assert.equal(ctx.textCalls, 0);
  }
});

test('非法坐标安全回退，不产生非有限值', () => {
  const { ctx, result } = render('spring', { x: Number.NaN, y: Infinity, scale: 2 });
  assert.equal(result, true);
  for (const rect of ctx.rects) {
    assert.ok(Number.isFinite(rect.x) && Number.isFinite(rect.y));
  }
});

test('不依赖 DOM、随机数、网络或文字', () => {
  const source = readFileSync(new URL('../src/encounter-icons.js', import.meta.url), 'utf8');
  for (const token of ['document', 'window', 'localStorage', 'Math.random', 'fetch(', 'fillText', 'createLinearGradient']) {
    assert.equal(source.includes(token), false, `源码包含 ${token}`);
  }
});

test('无效 ctx 安全返回 false', () => {
  assert.equal(drawEncounterIcon(null, 'spring', 0, 0, 1), false);
});
