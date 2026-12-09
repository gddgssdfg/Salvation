import test from 'node:test';
import assert from 'node:assert/strict';

class FakeCtx {
  constructor() {
    this.stack = [];
    this.depth = 0;
    this.maxDepth = 0;
    this.calls = [];
    this.arcs = [];
    this.rects = [];
    this.texts = [];
    this.globalAlpha = 1;
    this.fillStyle = '#000000';
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.font = '10px sans-serif';
    this.textAlign = 'start';
  }
  save() {
    this.stack.push({ globalAlpha: this.globalAlpha, fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth, font: this.font, textAlign: this.textAlign });
    this.depth += 1;
    this.maxDepth = Math.max(this.maxDepth, this.depth);
  }
  restore() {
    if (!this.stack.length) throw new Error('restore without save');
    Object.assign(this, this.stack.pop());
    this.depth -= 1;
  }
  translate(x, y) { this.calls.push({ op: 'translate', x, y }); }
  fillRect(x, y, w, h) {
    const call = { op: 'rect', x, y, w, h, color: this.fillStyle, alpha: this.globalAlpha };
    this.calls.push(call); this.rects.push(call);
  }
  beginPath() { this.calls.push({ op: 'beginPath' }); }
  arc(x, y, r, a0, a1) { this.arcs.push({ x, y, r, a0, a1, color: this.strokeStyle }); }
  stroke() { this.calls.push({ op: 'stroke', color: this.strokeStyle, width: this.lineWidth }); }
  fill() { this.calls.push({ op: 'fill', color: this.fillStyle }); }
  moveTo(x, y) { this.calls.push({ op: 'moveTo', x, y }); }
  lineTo(x, y) { this.calls.push({ op: 'lineTo', x, y }); }
  fillText(text, x, y) { this.texts.push({ text, x, y }); this.calls.push({ op: 'text', text, x, y }); }
}

globalThis.document = { getElementById: () => ({ getContext: () => new FakeCtx() }) };
globalThis.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; } };

const { drawLandmarkForChapter } = await import('../src/renderer.js');
const { LUNG_ANCHORS, normalizeTrialProgress, lungLandmarkOptions } = await import('../src/lung-landmark-adapter.js');

function draw(kind, state = {}, chapter = 'lung') {
  const ctx = new FakeCtx();
  const landmark = Object.freeze({
    id: `lm_${kind}`,
    kind,
    name: `${kind} 名称`,
    x: 500.4,
    y: 700.6,
    radius: 145,
    duration: 18,
    completed: false,
    active: false,
    progress: 0,
    ...state
  });
  const handled = drawLandmarkForChapter(ctx, landmark, 1.25, null, chapter);
  return { ctx, landmark, handled };
}

test('锚点与输入对象不被修改', () => {
  assert.deepEqual(LUNG_ANCHORS, { spring: 24, trial: 14, encounter: 9 });
  for (const kind of ['spring', 'trial', 'encounter']) {
    const { ctx, landmark, handled } = draw(kind, { active: true, progress: 9 });
    assert.equal(handled, true);
    assert.deepEqual(landmark, { id: `lm_${kind}`, kind, name: `${kind} 名称`, x: 500.4, y: 700.6, radius: 145, duration: 18, completed: false, active: true, progress: 9 });
    assert.equal(ctx.depth, 0, `${kind} save/restore 不平衡`);
  }
});

test('trial 进度秒换算并夹紧，缺省 duration 为 18', () => {
  assert.equal(normalizeTrialProgress(0, 18), 0);
  assert.equal(normalizeTrialProgress(9, 18), 0.5);
  assert.equal(normalizeTrialProgress(18, 18), 1);
  assert.equal(normalizeTrialProgress(9, undefined), 0.5);
  assert.equal(normalizeTrialProgress(9, 0), 0.5);
  assert.equal(normalizeTrialProgress(30, 18), 1);
  assert.equal(normalizeTrialProgress(-2, 18), 0);
  assert.equal(lungLandmarkOptions({ kind: 'trial', x: 1, y: 2, progress: 9 }, 0).progress, 0.5);
  assert.equal(lungLandmarkOptions({ kind: 'spring', x: 1, y: 2, progress: 9 }, 0).progress, 0);
  assert.equal(lungLandmarkOptions({ kind: 'encounter', x: 1, y: 2, progress: 9 }, 0).progress, 0);
});

test('trial 进度条宽度按 0 / 9 / 18 秒变化', () => {
  const widths = [0, 9, 18].map((progress) => {
    const { ctx } = draw('trial', { active: true, completed: false, progress });
    const bar = ctx.rects.find((rect) => rect.color === '#dec086');
    assert.ok(bar, `progress=${progress} 没有进度条`);
    return bar.w;
  });
  assert.deepEqual(widths, [0, 65, 130]);
  const { ctx } = draw('trial', { active: true, progress: 9, duration: undefined });
  assert.ok(ctx.texts.some((item) => item.text === '驻守 9.0 / 18 秒'));
});

test('completed 优先于 active，灯与进度条都不再显示', () => {
  const { ctx } = draw('trial', { active: true, completed: true, progress: 9 });
  assert.equal(ctx.rects.some((rect) => rect.color === '#dec086'), false, 'completed 仍画进度条');
  assert.equal(ctx.texts.some((item) => item.text.includes('驻守')), false, 'completed 仍画驻守文字');
  assert.equal(ctx.rects.some((rect) => rect.color === '#ecd08c'), false, 'completed 仍画亮灯');
});

test('三种地标未完成/进行中/完成输出不同，且不残留旧图颜色', () => {
  for (const kind of ['spring', 'trial', 'encounter']) {
    const a = draw(kind, { completed: false, active: false });
    const b = draw(kind, { completed: false, active: true });
    const c = draw(kind, { completed: true, active: true });
    assert.notDeepEqual(a.ctx.calls, b.ctx.calls, `${kind} active 无差异`);
    assert.notDeepEqual(b.ctx.calls, c.ctx.calls, `${kind} completed 无差异`);
  }
  const springColors = draw('spring', { completed: false }).ctx.rects.map((rect) => rect.color);
  const trialColors = draw('trial', { completed: false, active: true }).ctx.rects.map((rect) => rect.color);
  const encounterColors = draw('encounter', { completed: false }).ctx.rects.map((rect) => rect.color);
  for (const old of ['#4e8b80', '#29423f', '#7c8e70', '#183b3e', '#b3bb88']) assert.equal(springColors.includes(old), false, `spring 旧色 ${old}`);
  for (const old of ['#182f2b', '#607768', '#f4d797', '#d6b876', '#779878']) assert.equal(trialColors.includes(old), false, `trial 旧色 ${old}`);
  for (const old of ['#263f39', '#967957', '#c8c5a1']) assert.equal(encounterColors.includes(old), false, `encounter 旧色 ${old}`);
  assert.ok(springColors.includes('#5f8f8a'), 'spring 未使用新水色');
  assert.ok(trialColors.includes('#ecd08c'), 'trial 未使用新灯色');
  assert.ok(encounterColors.includes('#d8c9a3'), 'encounter 未使用新卷轴纸色');
});

test('名称、完成后缀、试炼范围圈保持原语义', () => {
  const trial = draw('trial', { completed: false, active: true });
  assert.ok(trial.ctx.arcs.some((arc) => arc.r === 145), '缺少试炼范围圈');
  assert.ok(trial.ctx.arcs.some((arc) => arc.r === 137), '缺少内圈');
  assert.ok(trial.ctx.texts.some((item) => item.text === 'trial 名称'));

  const encounter = draw('encounter', { completed: true });
  assert.ok(encounter.ctx.texts.some((item) => item.text === 'encounter 名称 · 已结束'));
  const spring = draw('spring', { completed: true });
  assert.ok(spring.ctx.texts.some((item) => item.text === 'spring 名称 · 已取'));
});

test('只有肺境启用新地标，其他章不进入绘制', () => {
  for (const kind of ['spring', 'trial', 'encounter']) {
    const { ctx, handled } = draw(kind, {}, 'liver');
    assert.equal(handled, false, `${kind} 在肝境仍被新模块接管`);
    assert.equal(ctx.calls.length, 0, `${kind} 在肝境产生了新绘制`);
  }
  const entrance = new FakeCtx();
  assert.equal(drawLandmarkForChapter(entrance, { kind: 'entrance', x: 500, y: 700, name: '入口' }, 1, null, 'lung'), false, '入口不应走新地标');
  assert.equal(entrance.calls.length, 0, '入口产生了新绘制');
});

test('像素对齐：药匣卷轴宽度为偶数，锚点取整', () => {
  for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
    const { ctx } = draw('encounter', { progress });
    for (const rect of ctx.rects) {
      assert.ok(Number.isInteger(rect.x), `x 非整数 ${rect.x}`);
      assert.ok(Number.isInteger(rect.y), `y 非整数 ${rect.y}`);
      assert.ok(Number.isInteger(rect.w), `w 非整数 ${rect.w}`);
    }
    const scroll = ctx.rects.find((rect) => rect.color === '#d8c9a3' && rect.w >= 24 && rect.w <= 44);
    assert.ok(scroll, `progress=${progress} 缺少卷轴`);
    assert.equal(scroll.w % 2, 0, `卷轴宽度 ${scroll.w} 不是偶数`);
    assert.ok(Number.isInteger(scroll.x), '卷轴 x 为半像素');
    for (const call of ctx.calls.filter((item) => item.op === 'moveTo' || item.op === 'lineTo')) {
      assert.ok(Number.isInteger(call.x) && Number.isInteger(call.y), '线段坐标应为整数');
    }
  }
  assert.equal(lungLandmarkOptions({ kind: 'spring', x: 500.4, y: 700.6 }, 0).x, 500);
  assert.equal(lungLandmarkOptions({ kind: 'spring', x: 500.4, y: 700.6 }, 0).y, 725);
});

test('暂停时 game.time 不变则输出稳定，状态恢复', () => {
  const first = draw('trial', { active: true, progress: 9 });
  const second = draw('trial', { active: true, progress: 9 });
  assert.deepEqual(first.ctx.calls, second.ctx.calls);
  assert.equal(first.ctx.depth, 0);
  assert.equal(first.ctx.maxDepth, 2, 'renderer + module 应各一层 save');
  assert.equal(first.ctx.globalAlpha, 1);
  assert.equal(first.ctx.fillStyle, '#000000');
  assert.equal(first.ctx.strokeStyle, '#000000');
  assert.equal(first.ctx.lineWidth, 1);
});
