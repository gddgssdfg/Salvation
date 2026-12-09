import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawProjectile, PROJECTILE_META } from '../src/projectile-visual.js';

class FakeCtx {
  constructor() {
    this.stack = [];
    this.depth = 0;
    this.maxDepth = 0;
    this.tx = 0;
    this.ty = 0;
    this.angle = 0;
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.rects = [];
    this.calls = [];
    this.textCalls = 0;
  }
  save() {
    this.stack.push({ tx: this.tx, ty: this.ty, angle: this.angle, globalAlpha: this.globalAlpha, fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
    this.depth += 1; this.maxDepth = Math.max(this.maxDepth, this.depth);
  }
  restore() {
    if (!this.stack.length) throw new Error('restore without save');
    Object.assign(this, this.stack.pop()); this.depth -= 1;
  }
  translate(x, y) { this.tx = x; this.ty = y; this.calls.push({ op: 'translate', x, y }); }
  rotate(angle) { this.angle = angle; this.calls.push({ op: 'rotate', angle }); }
  fillRect(x, y, w, h) {
    const cos = Math.cos(this.angle), sin = Math.sin(this.angle);
    const point = (lx, ly) => ({ x: this.tx + lx * cos - ly * sin, y: this.ty + lx * sin + ly * cos });
    const points = [point(x, y), point(x + w, y), point(x + w, y + h), point(x, y + h)];
    const call = { op: 'rect', x, y, w, h, points, color: this.fillStyle, alpha: this.globalAlpha };
    this.rects.push(call); this.calls.push(call);
  }
  fillText() { this.textCalls += 1; throw new Error('text is not allowed'); }
}

function render(kind, { angle = 0, color, time = 1.2, x = 400, y = 300 } = {}) {
  const ctx = new FakeCtx();
  const input = Object.freeze({ kind, x, y, angle, color, time });
  drawProjectile(ctx, input);
  return { ctx, input };
}

test('元数据：尾迹上限、最大半径与结构区分', () => {
  for (const kind of ['arrow', 'needle']) {
    const meta = PROJECTILE_META[kind];
    assert.ok(meta.trail <= 28, `${kind} 尾迹 ${meta.trail}`);
    assert.ok(meta.maxRadius >= meta.trail, `${kind} 最大半径小于尾迹`);
  }
  assert.equal(PROJECTILE_META.arrow.fletching, true);
  assert.equal(PROJECTILE_META.needle.fletching, false);
});

test('四种方向下所有绘制点都在最大半径内', () => {
  for (const kind of ['arrow', 'needle']) {
    const meta = PROJECTILE_META[kind];
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      const { ctx } = render(kind, { angle, x: 400, y: 300 });
      assert.ok(ctx.rects.length > 0, `${kind} 没有绘制`);
      for (const rect of ctx.rects) {
        for (const point of rect.points) {
          assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y), `${kind} 坐标非有限`);
          const distance = Math.hypot(point.x - 400, point.y - 300);
          assert.ok(distance <= meta.maxRadius, `${kind} angle=${angle} 半径 ${distance.toFixed(2)} 超限`);
        }
      }
    }
  }
});

test('尾迹实际长度不超过元数据，方向 0 时位于负 x', () => {
  for (const kind of ['arrow', 'needle']) {
    const meta = PROJECTILE_META[kind];
    const { ctx } = render(kind, { angle: 0 });
    const trails = ctx.rects.filter((rect) => rect.alpha < 0.5);
    assert.ok(trails.length > 0, `${kind} 缺少尾迹`);
    const minX = Math.min(...trails.map((rect) => rect.x));
    assert.ok(minX >= -meta.trail, `${kind} 尾迹到 ${minX}`);
    assert.ok(Math.min(...trails.map((rect) => rect.x)) < 0, `${kind} 尾迹不在负 x 方向`);
  }
});

test('save/restore 状态完整恢复', () => {
  for (const kind of ['arrow', 'needle', 'unknown']) {
    const { ctx } = render(kind, { angle: Math.PI / 2 });
    assert.equal(ctx.depth, 0, `${kind} 深度未归零`);
    assert.equal(ctx.stack.length, 0, `${kind} 状态栈未清空`);
    assert.equal(ctx.maxDepth, kind === 'unknown' ? 0 : 1, `${kind} save 层数异常`);
    assert.equal(ctx.tx, 0);
    assert.equal(ctx.ty, 0);
    assert.equal(ctx.angle, 0);
    assert.equal(ctx.globalAlpha, 1);
    assert.equal(ctx.fillStyle, '#000000');
    assert.equal(ctx.strokeStyle, '#000000');
    assert.equal(ctx.lineWidth, 1);
    assert.equal(ctx.textCalls, 0);
  }
});

test('输入对象冻结后不变，非法数值被安全处理', () => {
  const { input } = render('arrow', { angle: Math.PI / 3, color: '#ff8800', time: 2 });
  assert.deepEqual(input, { kind: 'arrow', x: 400, y: 300, angle: Math.PI / 3, color: '#ff8800', time: 2 });

  const ctx = new FakeCtx();
  drawProjectile(ctx, { kind: 'needle', x: Number.NaN, y: Infinity, angle: Number.NaN, color: 'not-a-color', time: Infinity });
  assert.ok(ctx.rects.length > 0);
  for (const rect of ctx.rects) for (const point of rect.points) assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y));
  assert.ok(ctx.rects.some((rect) => rect.color === '#8fb8a8'), '非法颜色没有回退');
});

test('箭矢与针形不只靠颜色区分', () => {
  const color = '#ff8800';
  const arrow = render('arrow', { color });
  const needle = render('needle', { color });
  assert.notEqual(arrow.ctx.rects.length, needle.ctx.rects.length, '两者矩形数量相同');
  const arrowW = Math.max(...arrow.ctx.rects.map((rect) => rect.y + rect.h)) - Math.min(...arrow.ctx.rects.map((rect) => rect.y));
  const needleW = Math.max(...needle.ctx.rects.map((rect) => rect.y + rect.h)) - Math.min(...needle.ctx.rects.map((rect) => rect.y));
  assert.ok(arrowW > needleW, '箭矢与针形宽度没有结构差异');
  assert.ok(arrow.ctx.rects.some((rect) => rect.color === '#f0d9a0'), '箭头高光缺失');
  assert.ok(needle.ctx.rects.some((rect) => rect.color === '#f0d9a0'), '针尖高光缺失');
});

test('自定义颜色被采用，非法颜色回退', () => {
  const custom = render('arrow', { color: '#123456' });
  assert.ok(custom.ctx.rects.some((rect) => rect.color === '#123456'));
  const fallback = render('arrow', { color: 'red' });
  assert.ok(fallback.ctx.rects.some((rect) => rect.color === '#d8b46a'));
});

test('相同参数稳定，time 只改变尾迹透明度', () => {
  for (const kind of ['arrow', 'needle']) {
    assert.deepEqual(render(kind, { time: 1 }).ctx.calls, render(kind, { time: 1 }).ctx.calls);
    assert.notDeepEqual(render(kind, { time: 1 }).ctx.calls, render(kind, { time: 2 }).ctx.calls);
  }
});

test('不依赖 DOM、随机数、网络或文字', () => {
  const source = readFileSync(new URL('../src/projectile-visual.js', import.meta.url), 'utf8');
  for (const token of ['document', 'window', 'localStorage', 'Math.random', 'fetch(', 'fillText']) {
    assert.equal(source.includes(token), false, `源码包含 ${token}`);
  }
});

test('无效 ctx 与未知 kind 安全返回', () => {
  assert.doesNotThrow(() => drawProjectile(null, { kind: 'arrow', x: 0, y: 0, angle: 0, time: 0 }));
  const ctx = new FakeCtx();
  drawProjectile(ctx, { kind: 'unknown', x: 0, y: 0, angle: 0, time: 0 });
  assert.equal(ctx.calls.length, 0);
  assert.equal(ctx.depth, 0);
});
