import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawDefeatCue, DEFEAT_VISUAL_META } from '../src/defeat-visual.js';

class FakeCtx {
  constructor() {
    this.stack = [];
    this.depth = 0;
    this.maxDepth = 0;
    this.calls = [];
    this.rects = [];
    this.tx = 0;
    this.ty = 0;
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.textCalls = 0;
  }
  save() {
    this.stack.push({ tx: this.tx, ty: this.ty, globalAlpha: this.globalAlpha, fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
    this.depth += 1; this.maxDepth = Math.max(this.maxDepth, this.depth);
  }
  restore() {
    if (!this.stack.length) throw new Error('restore without save');
    Object.assign(this, this.stack.pop()); this.depth -= 1;
  }
  translate(x, y) { this.tx = x; this.ty = y; this.calls.push({ op: 'translate', x, y }); }
  fillRect(x, y, w, h) {
    const call = { op: 'rect', x: x + this.tx, y: y + this.ty, w, h, color: this.fillStyle, alpha: this.globalAlpha };
    this.calls.push(call); this.rects.push(call);
  }
  fillText() { this.textCalls += 1; throw new Error('text is not allowed'); }
}

function render(kind, { radius = 20, progress = 0.5, color, x = 400, y = 300 } = {}) {
  const ctx = new FakeCtx();
  const input = Object.freeze({ kind, x, y, radius, progress, color });
  drawDefeatCue(ctx, input);
  return { ctx, input };
}

test('元数据：固定绘制数与最大半径', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const meta = DEFEAT_VISUAL_META[kind];
    assert.equal(meta.drawCalls, meta.fragments);
    assert.ok(meta.maxRadius >= 48, `${kind} 上限过小`);
    assert.ok(meta.fallback.startsWith('#'));
  }
  assert.equal(DEFEAT_VISUAL_META.boss.layers, 2);
});

test('固定绘制开销：三类 × 三进度 × 三半径', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const meta = DEFEAT_VISUAL_META[kind];
    for (const progress of [0, 0.5, 1]) {
      for (const radius of [4, 20, 48]) {
        const { ctx } = render(kind, { radius, progress });
        assert.equal(ctx.rects.length, meta.drawCalls, `${kind} p=${progress} r=${radius} 绘制数`);
        assert.equal(ctx.calls.filter((call) => call.op === 'rect').length, meta.drawCalls);
      }
    }
  }
});

test('完整边界：所有矩形四角在 maxRadius 内', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const meta = DEFEAT_VISUAL_META[kind];
    for (const progress of [0, 0.5, 1]) {
      for (const radius of [4, 20, 48]) {
        const { ctx } = render(kind, { radius, progress });
        for (const rect of ctx.rects) {
          for (const [x, y] of [[rect.x, rect.y], [rect.x + rect.w, rect.y], [rect.x + rect.w, rect.y + rect.h], [rect.x, rect.y + rect.h]]) {
            const distance = Math.hypot(x - 400, y - 300);
            assert.ok(distance <= meta.maxRadius, `${kind} p=${progress} r=${radius} 半径 ${distance.toFixed(2)} 超限`);
          }
        }
      }
    }
  }
});

test('progress 起点/中点/终点：散开并淡出', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const start = render(kind, { radius: 40, progress: 0 });
    const mid = render(kind, { radius: 40, progress: 0.5 });
    const end = render(kind, { radius: 40, progress: 1 });
    assert.notDeepEqual(start.ctx.calls, mid.ctx.calls, `${kind} 起点=中点`);
    assert.notDeepEqual(mid.ctx.calls, end.ctx.calls, `${kind} 中点=终点`);
    const averageAlpha = (ctx) => ctx.rects.reduce((sum, rect) => sum + rect.alpha, 0) / ctx.rects.length;
    assert.ok(averageAlpha(end.ctx) < averageAlpha(mid.ctx), `${kind} 终点未变淡`);
    assert.ok(averageAlpha(mid.ctx) < averageAlpha(start.ctx), `${kind} 中点未变淡`);
    assert.equal(end.ctx.rects.every((rect) => rect.alpha === 0), true, `${kind} 终点仍有可见碎片`);
  }
});

test('颜色只接受 3/4/6/8 位十六进制，5/7 位被拒绝', () => {
  const valid = ['#abc', '#abcd', '#aabbcc', '#aabbccdd'];
  const invalid = ['#abcde', '#abcdefg', '#ab', 'red', '#gggggg'];
  for (const color of valid) {
    const { ctx } = render('normal', { color });
    assert.ok(ctx.rects.some((rect) => rect.color === color), `有效颜色 ${color} 未采用`);
  }
  for (const color of invalid) {
    const { ctx } = render('normal', { color });
    assert.ok(ctx.rects.some((rect) => rect.color === '#b9a26b'), `非法颜色 ${color} 未回退`);
  }
});

test('boss 两层碎片，普通/精英单层', () => {
  const boss = render('boss', { color: '#aabbcc' });
  assert.ok(boss.ctx.rects.some((rect) => rect.color === '#6d7f70'), 'boss 缺少低亮度层');
  assert.ok(boss.ctx.rects.some((rect) => rect.color === '#aabbcc'), 'boss 缺少主层');
  const normal = render('normal', { color: '#aabbcc' });
  assert.equal(normal.ctx.rects.some((rect) => rect.color === '#6d7f70'), false);
});

test('save/restore、输入不变与确定性', () => {
  const first = render('boss', { radius: 48, progress: 0.4, color: '#aabbcc' });
  assert.equal(first.ctx.depth, 0);
  assert.equal(first.ctx.maxDepth, 1);
  assert.equal(first.ctx.globalAlpha, 1);
  assert.equal(first.ctx.fillStyle, '#000000');
  assert.equal(first.ctx.strokeStyle, '#000000');
  assert.equal(first.ctx.lineWidth, 1);
  assert.deepEqual(first.input, { kind: 'boss', x: 400, y: 300, radius: 48, progress: 0.4, color: '#aabbcc' });
  assert.deepEqual(first.ctx.calls, render('boss', { radius: 48, progress: 0.4, color: '#aabbcc' }).ctx.calls);
});

test('非法数值被夹紧，不产生非有限坐标', () => {
  const { ctx } = render('elite', { radius: 1000, progress: 2 });
  for (const rect of ctx.rects) {
    assert.ok(Number.isFinite(rect.x) && Number.isFinite(rect.y));
  }
  const nan = new FakeCtx();
  drawDefeatCue(nan, { kind: 'normal', x: Number.NaN, y: Infinity, radius: Number.NaN, progress: Number.NaN, color: '#abcde' });
  for (const rect of nan.rects) assert.ok(Number.isFinite(rect.x) && Number.isFinite(rect.y));
});

test('不依赖 DOM、随机数、网络、文字或光圈', () => {
  const source = readFileSync(new URL('../src/defeat-visual.js', import.meta.url), 'utf8');
  for (const token of ['document', 'window', 'localStorage', 'Math.random', 'fetch(', 'fillText', 'arc(']) {
    assert.equal(source.includes(token), false, `源码包含 ${token}`);
  }
});

test('无效 ctx 与未知 kind 安全返回', () => {
  assert.doesNotThrow(() => drawDefeatCue(null, { kind: 'normal', x: 0, y: 0, radius: 20, progress: 0.5 }));
  const ctx = new FakeCtx();
  drawDefeatCue(ctx, { kind: 'unknown', x: 0, y: 0, radius: 20, progress: 0.5 });
  assert.equal(ctx.calls.length, 0);
  assert.equal(ctx.depth, 0);
});
