// Pure Canvas2D pixel landmarks for the lung chapter.
// No DOM, no game-state access, no randomness, no network, no text.
// Bottom-center anchor; one save/restore pair per call.

export const LANDMARK_META = Object.freeze({
  spring: Object.freeze({ width: 88, height: 64, anchor: 'bottom-center' }),
  trial: Object.freeze({ width: 80, height: 56, anchor: 'bottom-center' }),
  encounter: Object.freeze({ width: 72, height: 60, anchor: 'bottom-center' })
});

const C = {
  ink: '#22383a',
  stoneDark: '#566b66',
  stone: '#7c8b82',
  stoneLight: '#a3aa98',
  moss: '#5f7358',
  bambooDark: '#5f6044',
  bamboo: '#8a8a5f',
  waterDark: '#3f6664',
  water: '#5f8f8a',
  waterLight: '#9fc0b3',
  gold: '#c9a45f',
  goldLight: '#ecd08c',
  woodDark: '#4f3a2c',
  wood: '#7a5a42',
  paper: '#d8c9a3',
  paperShade: '#b09d78'
};

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function line(ctx, color, x1, y1, x2, y2, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function normalizeProgress(value) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

function drawSpring(ctx, { time, completed, active }) {
  const shimmer = completed ? 0 : 0.22 + 0.1 * Math.sin(time * 2.1);

  ctx.globalAlpha = 0.18;
  rect(ctx, C.ink, -40, -3, 80, 3);
  ctx.globalAlpha = 1;

  // Stone pool.
  rect(ctx, C.stoneDark, -40, -20, 80, 20);
  rect(ctx, C.stone, -44, -28, 88, 10);
  rect(ctx, C.stoneLight, -44, -28, 88, 2);
  rect(ctx, C.stoneDark, -34, -24, 68, 14);
  rect(ctx, C.waterDark, -32, -23, 64, 11);
  rect(ctx, C.water, -32, -23, 64, completed ? 7 : 9);

  if (!completed) {
    ctx.globalAlpha = shimmer;
    rect(ctx, C.waterLight, -24 + Math.round(Math.sin(time * 1.7) * 2), -20, 12, 2);
    rect(ctx, C.goldLight, 2 + Math.round(Math.cos(time * 1.3) * 2), -18, 8, 1);
    ctx.globalAlpha = 1;
  }

  if (active && !completed) {
    ctx.globalAlpha = 0.12;
    rect(ctx, C.waterLight, -30, -26, 60, 14);
    ctx.globalAlpha = 1;
  }

  // Bamboo outlet on the left.
  rect(ctx, C.bambooDark, -40, -58, 8, 34);
  rect(ctx, C.bamboo, -38, -58, 4, 34);
  line(ctx, C.bambooDark, -40, -50, -32, -50, 1);
  line(ctx, C.bambooDark, -40, -42, -32, -42, 1);
  rect(ctx, C.bamboo, -34, -54, 22, 5);
  rect(ctx, C.bambooDark, -34, -49, 22, 1);
  line(ctx, C.ink, -13, -53, -13, -47, 1);

  if (!completed) {
    ctx.globalAlpha = 0.7;
    rect(ctx, C.waterLight, -15, -46, 2, 4);
    ctx.globalAlpha = 1;
  }
}

function drawTrial(ctx, { time, completed, active, progress }) {
  ctx.globalAlpha = 0.18;
  rect(ctx, C.ink, -36, -3, 72, 3);
  ctx.globalAlpha = 1;

  // Low stone platform.
  rect(ctx, C.stoneDark, -38, -16, 76, 16);
  rect(ctx, C.stone, -36, -22, 72, 6);
  rect(ctx, C.stoneLight, -36, -22, 72, 2);
  rect(ctx, C.stone, -30, -26, 60, 4);
  rect(ctx, C.moss, -34, -17, 10, 2);

  const glow = completed ? 0 : (active ? 0.2 + 0.06 * Math.sin(time * 2.4) + progress * 0.04 : 0);
  for (const x of [-24, 0, 24]) {
    rect(ctx, C.ink, x - 2, -34, 4, 8);
    rect(ctx, C.gold, x - 7, -36, 14, 4);
    if (glow > 0) {
      ctx.globalAlpha = glow;
      rect(ctx, C.goldLight, x - 11, -43, 22, 12);
      ctx.globalAlpha = 1;
      rect(ctx, C.goldLight, x - 2, -39, 4, 4);
      rect(ctx, C.paper, x - 1, -38, 2, 2);
    } else {
      rect(ctx, C.stoneDark, x - 7, -36, 14, 4);
      rect(ctx, C.ink, x - 1, -40, 2, 3);
    }
  }

  if (completed) {
    ctx.globalAlpha = 0.25;
    rect(ctx, C.ink, -38, -22, 76, 4);
    ctx.globalAlpha = 1;
  }
}

function drawEncounter(ctx, { time, completed, active, progress }) {
  ctx.globalAlpha = 0.18;
  rect(ctx, C.ink, -32, -3, 64, 3);
  ctx.globalAlpha = 1;

  // Wooden medicine box.
  rect(ctx, C.woodDark, -32, -30, 64, 30);
  rect(ctx, C.wood, -30, -28, 60, 26);
  rect(ctx, C.woodDark, -30, -28, 60, 2);
  rect(ctx, C.gold, -4, -22, 8, 5);
  rect(ctx, C.goldLight, -3, -21, 2, 2);

  if (completed) {
    // Closed lid, no scroll visible.
    rect(ctx, C.woodDark, -34, -40, 68, 10);
    rect(ctx, C.wood, -32, -38, 64, 8);
    rect(ctx, C.woodDark, -32, -31, 64, 2);
    rect(ctx, C.gold, -3, -33, 6, 3);
    return;
  }

  // Open lid, interior and scroll.
  rect(ctx, C.woodDark, -30, -52, 60, 9);
  rect(ctx, C.wood, -28, -50, 56, 7);
  rect(ctx, C.paperShade, -28, -30, 56, 9);
  const scrollWidth = 24 + Math.round(normalizeProgress(progress) * 10) * 2; // even width for integer half-pixel alignment
  rect(ctx, C.paper, -scrollWidth / 2, -38, scrollWidth, 8);
  rect(ctx, C.paperShade, -scrollWidth / 2, -38, 3, 8);
  rect(ctx, C.paperShade, scrollWidth / 2 - 3, -38, 3, 8);
  line(ctx, C.paperShade, -scrollWidth / 2 + 5, -35, scrollWidth / 2 - 5, -35, 1);
  line(ctx, C.paperShade, -scrollWidth / 2 + 5, -32, scrollWidth / 2 - 5, -32, 1);

  if (active) {
    ctx.globalAlpha = 0.14 + 0.04 * Math.sin(time * 2.0);
    rect(ctx, C.goldLight, -18, -42, 36, 14);
    ctx.globalAlpha = 1;
  }
}

export function drawLungLandmark(ctx, { kind, x = 0, y = 0, time = 0, completed = false, active = false, progress = 0 } = {}) {
  if (!ctx || typeof ctx.save !== 'function' || typeof ctx.restore !== 'function' || typeof ctx.fillRect !== 'function') return;

  const px = Number.isFinite(x) ? x : 0;
  const py = Number.isFinite(y) ? y : 0;
  const t = Number.isFinite(time) ? time : 0;
  const state = { time: t, completed: completed === true, active: active === true, progress: normalizeProgress(progress) };

  ctx.save();
  try {
    ctx.translate(px, py);
    if (kind === 'spring') drawSpring(ctx, state);
    else if (kind === 'trial') drawTrial(ctx, state);
    else if (kind === 'encounter') drawEncounter(ctx, state);
  } finally {
    ctx.restore();
  }
}
