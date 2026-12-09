// Pure Canvas2D defeat dissolve cue for runner/tank/elite/boss.
// Presentation only. No cell animation, death logic, rewards, collision or randomness.

export const DEFEAT_VISUAL_META = Object.freeze({
  normal: Object.freeze({ fragments: 8, drawCalls: 8, layers: 1, maxRadius: 64, fallback: '#b9a26b' }),
  elite: Object.freeze({ fragments: 12, drawCalls: 12, layers: 1, maxRadius: 72, fallback: '#c9a45f' }),
  boss: Object.freeze({ fragments: 18, drawCalls: 18, layers: 2, maxRadius: 84, fallback: '#d0aa62' })
});

const MUTED = '#6d7f70';
const COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function safeColor(value, fallback) {
  return typeof value === 'string' && COLOR_RE.test(value) ? value : fallback;
}

export function drawDefeatCue(ctx, { x = 0, y = 0, radius = 20, kind = 'normal', progress = 0, color } = {}) {
  if (!ctx || typeof ctx.save !== 'function' || typeof ctx.restore !== 'function' || typeof ctx.fillRect !== 'function') return;
  if (!Object.hasOwn(DEFEAT_VISUAL_META, kind)) return;

  const meta = DEFEAT_VISUAL_META[kind];
  const px = Number.isFinite(x) ? Math.round(x) : 0;
  const py = Number.isFinite(y) ? Math.round(y) : 0;
  const r = clamp(Number.isFinite(radius) ? radius : 20, 4, 48);
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const main = safeColor(color, meta.fallback);

  ctx.save();
  try {
    ctx.translate(px, py);
    for (let i = 0; i < meta.fragments; i++) {
      const layer = kind === 'boss' && i % 2 === 1 ? 1 : 0;
      const angle = (i / meta.fragments) * Math.PI * 2 + layer * 0.31;
      const distance = r * (0.18 + layer * 0.1) + p * r * (0.9 + layer * 0.16);
      const size = 2 + (i % 3);
      const alpha = Math.max(0, (1 - p) * (layer ? 0.35 : 0.7));
      ctx.globalAlpha = alpha;
      fill(ctx, layer ? MUTED : main, Math.cos(angle) * distance - size / 2, Math.sin(angle) * distance - size / 2, size, size);
    }
  } finally {
    ctx.restore();
  }
}
