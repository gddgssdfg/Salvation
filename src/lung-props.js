// Pure Canvas2D pixel decorations for the lung chapter.
// No DOM access, no randomness, no input mutation, no external assets.
// All props use bottom-center anchoring and fit inside their declared boxes.

export const PROP_META = Object.freeze({
  lantern: Object.freeze({ width: 32, height: 48, anchor: 'bottom-center' }),
  stone: Object.freeze({ width: 44, height: 32, anchor: 'bottom-center' }),
  reed: Object.freeze({ width: 40, height: 56, anchor: 'bottom-center' })
});

const C = {
  ink: '#1d3436',
  tealDark: '#2f4f4e',
  teal: '#4a6b64',
  tealLight: '#769087',
  moss: '#5d7358',
  mossLight: '#7f9270',
  paper: '#d8b46a',
  paperLight: '#efd39a',
  paperShade: '#a98245'
};

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function sway(time, phase, amplitude) {
  return Math.round(Math.sin(time * 1.3 + phase) * amplitude);
}

function drawLantern(ctx, time) {
  ctx.globalAlpha = 0.18;
  fill(ctx, C.ink, -13, -3, 26, 3);
  ctx.globalAlpha = 1;

  // Stone base and post.
  fill(ctx, C.tealDark, -12, -6, 24, 6);
  fill(ctx, C.tealLight, -12, -6, 24, 1);
  fill(ctx, C.ink, -2, -40, 4, 34);
  fill(ctx, C.tealLight, -1, -40, 1, 34);

  // Top cap.
  fill(ctx, C.tealDark, -11, -44, 22, 3);
  fill(ctx, C.teal, -11, -42, 22, 2);

  // Warm paper glow, low amplitude pulse.
  ctx.globalAlpha = 0.1 + 0.04 * Math.sin(time * 1.6);
  fill(ctx, C.paperLight, -10, -40, 20, 26);
  ctx.globalAlpha = 1;

  // Paper body, side shading and ribs.
  fill(ctx, C.paper, -9, -38, 18, 24);
  fill(ctx, C.paperShade, -9, -38, 3, 24);
  fill(ctx, C.paperShade, 6, -38, 3, 24);
  fill(ctx, C.paperShade, -5, -37, 1, 22);
  fill(ctx, C.paperShade, 0, -37, 1, 22);
  fill(ctx, C.paperShade, 4, -37, 1, 22);
  fill(ctx, C.tealDark, -10, -15, 20, 2);
  fill(ctx, C.paperShade, 0, -13, 1, 4);

  // Warm core.
  ctx.globalAlpha = 0.5;
  fill(ctx, C.paperLight, -2, -30, 4, 3);
  ctx.globalAlpha = 1;
}

function drawStone(ctx) {
  ctx.globalAlpha = 0.2;
  fill(ctx, C.ink, -19, -3, 38, 3);
  ctx.globalAlpha = 1;

  fill(ctx, C.tealDark, -22, -4, 44, 4);
  fill(ctx, C.tealDark, -15, -22, 26, 18);
  fill(ctx, C.teal, -21, -14, 13, 12);
  fill(ctx, C.teal, 3, -17, 16, 15);
  fill(ctx, C.tealLight, -13, -22, 18, 3);
  fill(ctx, C.tealLight, -20, -14, 10, 2);

  // Moss patches and two dark cracks.
  fill(ctx, C.moss, -11, -23, 7, 2);
  fill(ctx, C.moss, 5, -18, 4, 2);
  fill(ctx, C.mossLight, -10, -23, 3, 1);
  fill(ctx, C.ink, -3, -14, 1, 5);
  fill(ctx, C.ink, 9, -15, 1, 6);
}

function drawReed(ctx, time) {
  ctx.globalAlpha = 0.18;
  fill(ctx, C.ink, -17, -3, 34, 3);
  ctx.globalAlpha = 1;

  fill(ctx, C.moss, -18, -4, 36, 4);
  fill(ctx, C.tealDark, -18, -2, 36, 2);

  const stems = [
    { x: -12, h: 44, phase: 0.0 },
    { x: -6, h: 50, phase: 1.1 },
    { x: 0, h: 38, phase: 2.2 },
    { x: 7, h: 48, phase: 3.2 },
    { x: 13, h: 42, phase: 4.1 }
  ];

  for (const stem of stems) {
    const offset = sway(time, stem.phase, 2);
    const x = stem.x + offset;
    fill(ctx, C.teal, x, -stem.h, 2, stem.h);
    fill(ctx, C.tealLight, x, -stem.h, 1, stem.h);
    fill(ctx, C.moss, x - 4, -stem.h + 9, 4, 2);
    fill(ctx, C.mossLight, x - 3, -stem.h + 8, 2, 1);
    fill(ctx, C.paper, x - 2, -stem.h - 4, 6, 5);
    fill(ctx, C.paperShade, x - 2, -stem.h, 6, 1);
    fill(ctx, C.paperLight, x - 1, -stem.h - 4, 2, 2);
  }
}

export function drawLungProp(ctx, { kind, x = 0, y = 0, time = 0 } = {}) {
  if (!ctx || typeof ctx.save !== 'function' || typeof ctx.restore !== 'function' || typeof ctx.fillRect !== 'function') return;
  const px = Number.isFinite(x) ? x : 0;
  const py = Number.isFinite(y) ? y : 0;
  const t = Number.isFinite(time) ? time : 0;

  ctx.save();
  try {
    ctx.translate(px, py);
    if (kind === 'lantern') drawLantern(ctx, t);
    else if (kind === 'stone') drawStone(ctx);
    else if (kind === 'reed') drawReed(ctx, t);
  } finally {
    ctx.restore();
  }
}
