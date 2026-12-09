// Pure Canvas2D projectile visuals: arrow and needle.
// Presentation only. No collision, entity mutation, randomness, DOM, or network.

export const PROJECTILE_META = Object.freeze({
  arrow: Object.freeze({ length: 42, width: 8, trail: 28, maxRadius: 34, fletching: true }),
  needle: Object.freeze({ length: 40, width: 6, trail: 26, maxRadius: 32, fletching: false })
});

const OUTLINE = '#22383a';
const HIGHLIGHT = '#f0d9a0';
const FALLBACK = { arrow: '#d8b46a', needle: '#8fb8a8' };

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function safeColor(value, fallback) {
  return typeof value === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value) ? value : fallback;
}

function drawArrow(ctx, color, time) {
  const pulse = 0.16 + 0.08 * Math.sin(time * 5.2);

  ctx.globalAlpha = pulse;
  fill(ctx, color, -28, -1, 4, 2);
  fill(ctx, color, -24, -1, 4, 2);
  fill(ctx, color, -20, -1, 3, 2);
  ctx.globalAlpha = 1;

  // Shaft and outline.
  fill(ctx, OUTLINE, -8, -2, 14, 1);
  fill(ctx, OUTLINE, -8, 1, 14, 1);
  fill(ctx, color, -8, -1, 14, 2);

  // Fletching: two separated bars at the tail.
  fill(ctx, color, -11, -4, 3, 3);
  fill(ctx, color, -11, 1, 3, 3);
  fill(ctx, OUTLINE, -12, -4, 1, 3);
  fill(ctx, OUTLINE, -12, 1, 1, 3);
  fill(ctx, HIGHLIGHT, -10, -3, 1, 1);

  // Stepped arrowhead.
  fill(ctx, OUTLINE, 6, -3, 5, 1);
  fill(ctx, OUTLINE, 6, 2, 5, 1);
  fill(ctx, color, 6, -2, 5, 4);
  fill(ctx, OUTLINE, 10, -2, 4, 1);
  fill(ctx, OUTLINE, 10, 1, 4, 1);
  fill(ctx, color, 10, -1, 4, 2);
  fill(ctx, HIGHLIGHT, 12, -1, 2, 1);
}

function drawNeedle(ctx, color, time) {
  const pulse = 0.18 + 0.07 * Math.sin(time * 4.6);

  ctx.globalAlpha = pulse;
  fill(ctx, color, -26, -1, 4, 1);
  fill(ctx, color, -23, -1, 4, 1);
  fill(ctx, color, -20, -1, 3, 1);
  ctx.globalAlpha = 1;

  // Thin shaft with dark top/bottom edges.
  fill(ctx, OUTLINE, -10, -2, 18, 1);
  fill(ctx, OUTLINE, -10, 1, 18, 1);
  fill(ctx, color, -10, -1, 18, 2);

  // Twin tail wisps: structurally different from arrow fletching.
  fill(ctx, color, -13, -3, 4, 2);
  fill(ctx, color, -13, 1, 4, 2);
  fill(ctx, OUTLINE, -14, -3, 1, 2);
  fill(ctx, OUTLINE, -14, 1, 1, 2);
  fill(ctx, HIGHLIGHT, -12, -2, 1, 1);

  // Long stepped tip.
  fill(ctx, OUTLINE, 8, -2, 3, 1);
  fill(ctx, OUTLINE, 8, 1, 3, 1);
  fill(ctx, color, 8, -1, 4, 2);
  fill(ctx, color, 12, -1, 1, 2);
  fill(ctx, HIGHLIGHT, 10, -1, 2, 1);
}

export function drawProjectile(ctx, { x = 0, y = 0, angle = 0, kind = 'arrow', color, time = 0 } = {}) {
  if (!ctx || typeof ctx.save !== 'function' || typeof ctx.restore !== 'function' || typeof ctx.fillRect !== 'function') return;
  if (!Object.hasOwn(PROJECTILE_META, kind)) return;

  const px = Number.isFinite(x) ? Math.round(x) : 0;
  const py = Number.isFinite(y) ? Math.round(y) : 0;
  const a = Number.isFinite(angle) ? angle : 0;
  const t = Number.isFinite(time) ? time : 0;
  const main = safeColor(color, FALLBACK[kind]);

  ctx.save();
  try {
    ctx.translate(px, py);
    ctx.rotate(a);
    if (kind === 'arrow') drawArrow(ctx, main, t);
    else drawNeedle(ctx, main, t);
  } finally {
    ctx.restore();
  }
}
