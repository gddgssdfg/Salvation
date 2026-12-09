import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawSpawnCue, SPAWN_VISUAL_META } from '../src/spawn-visual.js';

class FakeCtx {
  constructor() {
    this.stack = [];
    this.depth = 0;
    this.maxDepth = 0;
    this.calls = [];
    this.rects = [];
    this.lines = [];
    this.tx = 0;
    this.ty = 0;
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.path = [];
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
  beginPath() { this.path = []; }
  moveTo(x, y) { this.path = [{ x: x + this.tx, y: y + this.ty }]; }
  lineTo(x, y) { this.path.push({ x: x + this.tx, y: y + this.ty }); }
  stroke() {
    if (this.path.length < 2) throw new Error('stroke without path');
    const [a, b] = this.path;
    const call = { op: 'line', x1: a.x, y1: a.y, x2: b.x, y2: b.y, color: this.strokeStyle, width: this.lineWidth, alpha: this.globalAlpha };
    this.calls.push(call); this.lines.push(call);
  }
  fillText() { this.textCalls += 1; throw new Error('text is not allowed'); }
}

function render(kind, { radius = 20, progress = 0.5, time = 1.2 } = {}) {
  const ctx = new FakeCtx();
  const input = Object.freeze({ kind, x: 400, y: 300, radius, progress, time });
  drawSpawnCue(ctx, input);
  return { ctx, input };
}

test('元数据同步：center 锚点、half-extent 上限', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const meta = SPAWN_VISUAL_META[kind];
    assert.equal(meta.anchor, 'center');
    assert.equal(meta.maxPixelsUnit, 'half-extent');
    assert.ok(meta.maxPixels >= 64 && meta.maxPixels <= 160);
  }
});

test('完整绘制边界：三类 × progress 0/.5/1 × 半径 4/20/80', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const meta = SPAWN_VISUAL_META[kind];
    for (const progress of [0, 0.5, 1]) {
      for (const radius of [4, 20, 80]) {
        const { ctx } = render(kind, { radius, progress });
        for (const rect of ctx.rects) {
          const left = rect.x - 400, right = rect.x + rect.w - 400, top = rect.y - 300, bottom = rect.y + rect.h - 300;
          assert.ok(left >= -meta.maxPixels && right <= meta.maxPixels, `${kind} ${progress} ${radius} rect x ${left}..${right}`);
          assert.ok(top >= -meta.maxPixels && bottom <= meta.maxPixels, `${kind} ${progress} ${radius} rect y ${top}..${bottom}`);
        }
        for (const line of ctx.lines) {
          const half = line.width / 2;
          const minX = Math.min(line.x1, line.x2) - 400 - half, maxX = Math.max(line.x1, line.x2) - 400 + half;
          const minY = Math.min(line.y1, line.y2) - 300 - half, maxY = Math.max(line.y1, line.y2) - 300 + half;
          assert.ok(minX >= -meta.maxPixels && maxX <= meta.maxPixels, `${kind} line x 越界`);
          assert.ok(minY >= -meta.maxPixels && maxY <= meta.maxPixels, `${kind} line y 越界`);
        }
      }
    }
  }
});

test('地面轮廓实际应用 groundOffset，而非画在中心', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const meta = SPAWN_VISUAL_META[kind];
    const radius = 80;
    const { ctx } = render(kind, { radius, progress: 0.5 });
    const grounds = ctx.rects.filter((rect) => rect.color === '#4f6260');
    assert.ok(grounds.length > 0, `${kind} 缺少地面轮廓`);
    const averageY = grounds.reduce((sum, rect) => sum + rect.y + rect.h / 2, 0) / grounds.length;
    const expected = radius * meta.groundOffset;
    assert.ok(averageY > expected * 0.7, `${kind} 地面轮廓平均 y=${averageY.toFixed(1)}，应接近 ${expected.toFixed(1)}`);
    assert.ok(averageY > 0, `${kind} 地面轮廓仍在中心附近`);
  }
});

test('extent 被使用：外层碎片随半径扩大并在上限截断', () => {
  const maxFragmentDistance = (radius) => {
    const { ctx } = render('normal', { radius, progress: 0 });
    const fragments = ctx.rects.filter((rect) => rect.color === '#6d7f80' || rect.color === '#8a9a92');
    return Math.max(...fragments.map((rect) => Math.hypot(rect.x + rect.w / 2 - 400, rect.y + rect.h / 2 - 300)));
  };
  const tiny = maxFragmentDistance(4);
  const medium = maxFragmentDistance(20);
  const large = maxFragmentDistance(80);
  assert.ok(medium > tiny, '半径 20 未比 4 更外');
  assert.ok(large > medium, '半径 80 未比 20 更外');
  assert.ok(large <= SPAWN_VISUAL_META.normal.maxPixels, '外层碎片超过上限');
});

test('progress 起点/中点/终点碎片聚拢', () => {
  const average = (kind, progress) => {
    const { ctx } = render(kind, { radius: 40, progress });
    const first = kind === 'normal' ? '#6d7f80' : kind === 'elite' ? '#8f8360' : '#778b7c';
    const fragments = ctx.rects.filter((rect) => rect.color === first);
    return fragments.reduce((sum, rect) => sum + Math.hypot(rect.x + rect.w / 2, rect.y + rect.h / 2), 0) / fragments.length;
  };
  for (const kind of ['normal', 'elite', 'boss']) {
    assert.ok(average(kind, 1) < average(kind, 0.5), `${kind} 中点未比起点近`);
    assert.ok(average(kind, 0.5) < average(kind, 0), `${kind} 终点未比中点近`);
  }
});

test('save/restore 与暂停确定性', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const first = render(kind, { radius: 80, progress: 0.5, time: 2 });
    assert.equal(first.ctx.depth, 0);
    assert.equal(first.ctx.maxDepth, 1);
    assert.equal(first.ctx.globalAlpha, 1);
    assert.equal(first.ctx.fillStyle, '#000000');
    assert.equal(first.ctx.strokeStyle, '#000000');
    assert.equal(first.ctx.lineWidth, 1);
    const second = render(kind, { radius: 80, progress: 0.5, time: 2 });
    assert.deepEqual(first.ctx.calls, second.ctx.calls);
    const moved = render(kind, { radius: 80, progress: 0.5, time: 3 });
    assert.notDeepEqual(first.ctx.calls, moved.ctx.calls);
  }
});

test('输入对象冻结后不变', () => {
  for (const kind of ['normal', 'elite', 'boss']) {
    const { input } = render(kind, { radius: 20, progress: 0.4, time: 1.5 });
    assert.deepEqual(input, { kind, x: 400, y: 300, radius: 20, progress: 0.4, time: 1.5 });
  }
  const ctx = new FakeCtx();
  const input = Object.freeze({ kind: 'normal', x: 400, y: 300, radius: 20, progress: 0.4, time: 1.5 });
  drawSpawnCue(ctx, input);
  assert.deepEqual(input, { kind: 'normal', x: 400, y: 300, radius: 20, progress: 0.4, time: 1.5 });
});

test('三类不只靠颜色：碎片/轮廓/刻线数量递增', () => {
  const counts = ['normal', 'elite', 'boss'].map((kind) => {
    const { ctx } = render(kind, { radius: 40, progress: 0.5 });
    return { rects: ctx.rects.length, lines: ctx.lines.length };
  });
  assert.ok(counts[0].rects < counts[1].rects && counts[1].rects < counts[2].rects);
  assert.equal(counts[0].lines, 0);
  assert.equal(counts[1].lines, 4);
  assert.equal(counts[2].lines, 8);
});

test('不依赖 DOM、随机数、网络或文字', () => {
  const source = readFileSync(new URL('../src/spawn-visual.js', import.meta.url), 'utf8');
  for (const token of ['document', 'window', 'localStorage', 'Math.random', 'fetch(', 'fillText']) {
    assert.equal(source.includes(token), false, `源码包含 ${token}`);
  }
});

test('无效 ctx 与未知 kind 安全返回', () => {
  assert.doesNotThrow(() => drawSpawnCue(null, { kind: 'normal', x: 0, y: 0, radius: 20, progress: 0.5, time: 0 }));
  const ctx = new FakeCtx();
  drawSpawnCue(ctx, { kind: 'unknown', x: 0, y: 0, radius: 20, progress: 0.5, time: 0 });
  assert.equal(ctx.calls.length, 0);
  assert.equal(ctx.depth, 0);
});
