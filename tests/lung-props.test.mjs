import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawLungProp, PROP_META } from '../src/lung-props.js';

class FakeCtx {
  constructor() {
    this.stack = [];
    this.depth = 0;
    this.maxDepth = 0;
    this.calls = [];
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.textCalls = 0;
  }
  save() {
    this.stack.push({ globalAlpha: this.globalAlpha, fillStyle: this.fillStyle });
    this.depth += 1;
    this.maxDepth = Math.max(this.maxDepth, this.depth);
  }
  restore() {
    if (this.stack.length === 0) throw new Error('restore without save');
    const state = this.stack.pop();
    this.globalAlpha = state.globalAlpha;
    this.fillStyle = state.fillStyle;
    this.depth -= 1;
  }
  translate(x, y) {
    if (this.depth <= 0) throw new Error('translate outside save');
    this.calls.push({ op: 'translate', x, y });
  }
  fillRect(x, y, w, h) {
    if (this.depth <= 0) throw new Error('fillRect outside save');
    this.calls.push({ op: 'rect', x, y, w, h, color: this.fillStyle, alpha: this.globalAlpha });
  }
  fillText() {
    this.textCalls += 1;
    throw new Error('text is not allowed');
  }
}

function render(kind, time = 0) {
  const ctx = new FakeCtx();
  drawLungProp(ctx, { kind, x: 100, y: 200, time });
  return ctx;
}

test('三种道具尺寸在 32–64 像素之间', () => {
  for (const kind of ['lantern', 'stone', 'reed']) {
    const meta = PROP_META[kind];
    assert.ok(meta, `缺少 ${kind}`);
    assert.ok(meta.width >= 32 && meta.width <= 64, `${kind} 宽度 ${meta.width}`);
    assert.ok(meta.height >= 32 && meta.height <= 64, `${kind} 高度 ${meta.height}`);
    assert.equal(meta.anchor, 'bottom-center');
  }
});

test('save/restore 成对，状态恢复', () => {
  for (const kind of ['lantern', 'stone', 'reed', 'unknown']) {
    const ctx = render(kind);
    assert.equal(ctx.depth, 0, `${kind} 深度未归零`);
    assert.equal(ctx.stack.length, 0, `${kind} 状态栈未清空`);
    assert.equal(ctx.maxDepth, 1, `${kind} 出现嵌套 save`);
    assert.equal(ctx.globalAlpha, 1, `${kind} globalAlpha 未恢复`);
    assert.equal(ctx.fillStyle, '#000000', `${kind} fillStyle 未恢复`);
    assert.equal(ctx.textCalls, 0, `${kind} 调用了文字`);
  }
});

test('绘制范围不超出声明的宽高', () => {
  for (const kind of ['lantern', 'stone', 'reed']) {
    const { width, height } = PROP_META[kind];
    const ctx = render(kind, 1.7);
    const rects = ctx.calls.filter((call) => call.op === 'rect');
    assert.ok(rects.length > 0, `${kind} 没有绘制`);
    for (const rect of rects) {
      assert.ok(rect.x >= -width / 2, `${kind} x 左越界 ${rect.x}`);
      assert.ok(rect.x + rect.w <= width / 2, `${kind} x 右越界 ${rect.x + rect.w}`);
      assert.ok(rect.y >= -height, `${kind} y 上越界 ${rect.y}`);
      assert.ok(rect.y + rect.h <= 0, `${kind} y 下越界 ${rect.y + rect.h}`);
    }
  }
});

test('不修改输入对象', () => {
  const options = Object.freeze({ kind: 'lantern', x: 10, y: 20, time: 0.5 });
  assert.doesNotThrow(() => drawLungProp(new FakeCtx(), options));
  assert.deepEqual(options, { kind: 'lantern', x: 10, y: 20, time: 0.5 });
});

test('相同参数输出稳定，reed/lantern 随时间变化', () => {
  for (const kind of ['lantern', 'stone', 'reed']) {
    assert.deepEqual(render(kind, 0.4).calls, render(kind, 0.4).calls, `${kind} 不稳定`);
  }
  assert.notDeepEqual(render('reed', 0).calls, render('reed', 2).calls, 'reed 不随时间变化');
  assert.notDeepEqual(render('lantern', 0).calls, render('lantern', 2).calls, 'lantern 不随时间变化');
  assert.deepEqual(render('stone', 0).calls, render('stone', 2).calls, 'stone 应保持静态');
});

test('不依赖 DOM、随机数或外部资源', () => {
  const source = readFileSync(new URL('../src/lung-props.js', import.meta.url), 'utf8');
  for (const token of ['document', 'window', 'localStorage', 'Math.random', 'fetch(']) {
    assert.equal(source.includes(token), false, `源码包含 ${token}`);
  }
  assert.equal(/\bimage\b/i.test(source), false, '源码不应依赖图片资源');
});

test('无效 ctx 与未知 kind 安全返回', () => {
  assert.doesNotThrow(() => drawLungProp(null, { kind: 'lantern', x: 0, y: 0, time: 0 }));
  const ctx = render('unknown');
  assert.equal(ctx.calls.filter((call) => call.op === 'rect').length, 0);
  assert.equal(ctx.depth, 0);
});
