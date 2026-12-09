// Pure Canvas2D enemy spawn cue. Presentation only: no spawn timing, collision,
// damage, randomness, DOM, network, or input mutation.

export const SPAWN_VISUAL_META = Object.freeze({
  normal: Object.freeze({ anchor: 'center', fragments: 6, rings: 1, ticks: 0, extent: 1.7, maxPixels: 96, maxPixelsUnit: 'half-extent', groundOffset: 0.62 }),
  elite: Object.freeze({ anchor: 'center', fragments: 10, rings: 2, ticks: 4, extent: 2.1, maxPixels: 128, maxPixelsUnit: 'half-extent', groundOffset: 0.64 }),
  boss: Object.freeze({ anchor: 'center', fragments: 14, rings: 3, ticks: 8, extent: 2.5, maxPixels: 160, maxPixelsUnit: 'half-extent', groundOffset: 0.66 })
});

const COLORS = {
  normal: ['#6d7f80', '#8a9a92'],
  elite: ['#8f8360', '#c9a45f'],
  boss: ['#778b7c', '#d0aa62'],
  ground: '#4f6260',
  core: '#d8c9a3'
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function line(ctx, color, x1, y1, x2, y2, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1), Math.round(y1));
  ctx.lineTo(Math.round(x2), Math.round(y2));
  ctx.stroke();
}

function pixelRing(ctx, centerX, centerY, radiusX, radiusY, count, color, alpha) {
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    fill(ctx, color, centerX + Math.cos(angle) * radiusX - 1, centerY + Math.sin(angle) * radiusY - 1, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawCue(ctx, kind, radius, progress, time) {
  const meta = SPAWN_VISUAL_META[kind];
  const palette = COLORS[kind];
  const r = clamp(radius, 4, 80);
  const p = clamp(progress, 0, 1);
  const extent = Math.min(r * meta.extent, meta.maxPixels);
  const groundY = r * meta.groundOffset;

  // Ground outline: dashed pixel rings centered at the visual ground point.
  for (let ring = 0; ring < meta.rings; ring++) {
    const ringRadius = Math.min(r * (0.88 + ring * 0.2), meta.maxPixels - 2);
    const count = 18 + ring * 6;
    pixelRing(ctx, 0, groundY, ringRadius, ringRadius * 0.55, count, COLORS.ground, 0.12 + p * 0.24 - ring * 0.03);
  }

  // Fragments converge toward the body as progress approaches 1.
  const outer = Math.min(extent, meta.maxPixels - 2);
  const inner = r * 0.78;
  ctx.globalAlpha = 0.35 + p * 0.4;
  for (let i = 0; i < meta.fragments; i++) {
    const angle = (i / meta.fragments) * Math.PI * 2 + time * 0.35 + (1 - p) * 0.45;
    const distance = Math.min(inner + (1 - p) * (outer - inner), meta.maxPixels - 2);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * 0.62;
    const size = 2 + (i % 2);
    fill(ctx, palette[i % palette.length], x - size / 2, y - size / 2, size, size);
  }
  ctx.globalAlpha = 1;

  // Ticks are structural, not color-only: 0 / 4 / 8.
  for (let i = 0; i < meta.ticks; i++) {
    const angle = (i / meta.ticks) * Math.PI * 2 + time * 0.2;
    const inner = r * 1.02;
    const outer = inner + 5 + (i % 2) * 2;
    line(ctx, palette[1], Math.cos(angle) * inner, Math.sin(angle) * inner * 0.62 + groundY * 0.2,
      Math.cos(angle) * outer, Math.sin(angle) * outer * 0.62 + groundY * 0.2, 1);
  }

  // Small core marker; grows only slightly, no large symbol.
  const core = meta.rings === 1 ? 4 : meta.rings === 2 ? 5 : 6;
  ctx.globalAlpha = 0.2 + p * 0.45;
  fill(ctx, COLORS.core, -core / 2, -core / 2, core, core);
  ctx.globalAlpha = 1;
}

export function drawSpawnCue(ctx, { x = 0, y = 0, radius = 20, kind = 'normal', progress = 0, time = 0 } = {}) {
  if (!ctx || typeof ctx.save !== 'function' || typeof ctx.restore !== 'function' || typeof ctx.fillRect !== 'function') return;
  if (!Object.hasOwn(SPAWN_VISUAL_META, kind)) return;

  const px = Number.isFinite(x) ? Math.round(x) : 0;
  const py = Number.isFinite(y) ? Math.round(y) : 0;
  const rr = Number.isFinite(radius) ? radius : 20;
  const pp = Number.isFinite(progress) ? progress : 0;
  const tt = Number.isFinite(time) ? time : 0;

  ctx.save();
  try {
    ctx.translate(px, py);
    drawCue(ctx, kind, rr, pp, tt);
  } finally {
    ctx.restore();
  }
}
