// Six 24x24 encounter-card pixel icons. Pure Canvas2D.
// (x,y) is the top-left of the transparent 24x24 cell; scale is a positive integer.

const ICONS = {
  spring: {
    colors: {
      outline: '#203634',
      enamel: '#cfd8cf',
      shade: '#9aa9a2',
      water: '#5f9a92',
      light: '#a9cec4',
      rust: '#a8794f'
    },
    draw(ctx, c) {
      // Chipped enamel cup with a cyan water line.
      fill(ctx, c.outline, 5, 7, 14, 13);
      fill(ctx, c.enamel, 6, 8, 12, 11);
      fill(ctx, c.shade, 15, 8, 3, 11);
      fill(ctx, c.outline, 4, 5, 8, 2);
      fill(ctx, c.outline, 15, 5, 5, 2);
      fill(ctx, c.light, 5, 5, 6, 1);
      fill(ctx, c.rust, 12, 5, 3, 2);
      fill(ctx, c.water, 6, 13, 12, 2);
      fill(ctx, c.light, 7, 13, 7, 1);
      fill(ctx, c.outline, 6, 19, 12, 2);
    }
  },
  record: {
    colors: {
      outline: '#22383a',
      board: '#8a6a4a',
      boardLight: '#b08a60',
      paper: '#e0d8bd',
      paperShade: '#b9ae8d',
      clip: '#9aa3a0'
    },
    draw(ctx, c) {
      // Clipboard with a folded paper corner.
      fill(ctx, c.outline, 4, 3, 16, 19);
      fill(ctx, c.board, 5, 4, 14, 17);
      fill(ctx, c.boardLight, 5, 4, 12, 1);
      fill(ctx, c.outline, 9, 2, 6, 4);
      fill(ctx, c.clip, 10, 2, 4, 2);
      fill(ctx, c.clip, 10, 3, 2, 1);
      fill(ctx, c.paper, 7, 7, 10, 12);
      fill(ctx, c.paperShade, 7, 18, 8, 1);
      fill(ctx, c.paperShade, 15, 15, 2, 4);
      fill(ctx, c.outline, 16, 14, 2, 2);
    }
  },
  herb: {
    colors: {
      outline: '#203634',
      bottle: '#3f5b52',
      bottleLight: '#6f8a7a',
      label: '#ded3b5',
      labelShade: '#b3a684',
      herb: '#7f9a5f',
      cord: '#c9a45f'
    },
    draw(ctx, c) {
      // Dark medicine bottle with a folded paper tag.
      fill(ctx, c.outline, 8, 2, 8, 2);
      fill(ctx, c.outline, 9, 3, 6, 4);
      fill(ctx, c.bottleLight, 10, 3, 3, 3);
      fill(ctx, c.outline, 6, 7, 12, 14);
      fill(ctx, c.bottle, 7, 8, 10, 12);
      fill(ctx, c.bottleLight, 7, 8, 2, 12);
      fill(ctx, c.herb, 9, 10, 2, 1);
      fill(ctx, c.label, 8, 12, 8, 5);
      fill(ctx, c.labelShade, 8, 16, 4, 1);
      fill(ctx, c.cord, 15, 13, 1, 3);
      fill(ctx, c.outline, 16, 14, 4, 6);
      fill(ctx, c.label, 17, 15, 3, 4);
      fill(ctx, c.labelShade, 17, 18, 2, 1);
    }
  },
  shrine: {
    colors: {
      outline: '#22383a',
      stoneDark: '#566b66',
      stone: '#7c8b82',
      stoneLight: '#a3aa98',
      warm: '#c9a45f',
      warmLight: '#ecd08c'
    },
    draw(ctx, c) {
      // Small stone shrine with a warm lamp.
      fill(ctx, c.outline, 11, 2, 2, 2);
      fill(ctx, c.outline, 7, 4, 10, 2);
      fill(ctx, c.outline, 4, 6, 16, 4);
      fill(ctx, c.stone, 5, 6, 14, 2);
      fill(ctx, c.stoneLight, 6, 6, 12, 1);
      fill(ctx, c.outline, 6, 10, 3, 10);
      fill(ctx, c.outline, 15, 10, 3, 10);
      fill(ctx, c.stone, 7, 10, 1, 9);
      fill(ctx, c.stone, 16, 10, 1, 9);
      fill(ctx, c.stoneDark, 9, 11, 6, 8);
      fill(ctx, c.warm, 10, 13, 4, 4);
      fill(ctx, c.warmLight, 11, 14, 2, 1);
      fill(ctx, c.outline, 3, 19, 18, 3);
      fill(ctx, c.stone, 4, 19, 16, 2);
    }
  },
  relic: {
    colors: {
      outline: '#22383a',
      bronzeDark: '#6f5a3a',
      bronze: '#a9824f',
      bronzeLight: '#d0ab6d',
      patina: '#5f8f82',
      ribbon: '#b05a4a'
    },
    draw(ctx, c) {
      // Cracked bronze amulet on a short ribbon.
      fill(ctx, c.ribbon, 11, 2, 2, 3);
      fill(ctx, c.outline, 10, 4, 4, 2);
      fill(ctx, c.ribbon, 11, 4, 2, 2);
      fill(ctx, c.outline, 5, 6, 14, 14);
      fill(ctx, c.bronze, 6, 7, 12, 12);
      fill(ctx, c.bronzeLight, 7, 7, 8, 2);
      fill(ctx, c.bronzeDark, 7, 16, 10, 2);
      fill(ctx, c.patina, 8, 10, 2, 2);
      fill(ctx, c.patina, 15, 13, 2, 2);
      fill(ctx, c.outline, 12, 9, 1, 3);
      fill(ctx, c.outline, 13, 12, 1, 2);
      fill(ctx, c.outline, 14, 14, 1, 2);
      fill(ctx, c.outline, 11, 12, 2, 2);
    }
  },
  gate: {
    colors: {
      outline: '#22383a',
      stoneDark: '#566b66',
      stone: '#7c8b82',
      stoneLight: '#a3aa98',
      water: '#5f9a92',
      warm: '#c9a45f'
    },
    draw(ctx, c) {
      // Kidney gate with two wet posts and a warm lamp.
      fill(ctx, c.outline, 4, 5, 16, 3);
      fill(ctx, c.stone, 5, 5, 14, 1);
      fill(ctx, c.outline, 6, 3, 12, 2);
      fill(ctx, c.stoneLight, 7, 3, 10, 1);
      fill(ctx, c.outline, 5, 8, 3, 12);
      fill(ctx, c.outline, 16, 8, 3, 12);
      fill(ctx, c.stone, 6, 8, 1, 11);
      fill(ctx, c.stone, 17, 8, 1, 11);
      fill(ctx, c.stoneDark, 8, 8, 8, 12);
      fill(ctx, c.warm, 11, 10, 2, 2);
      fill(ctx, c.water, 8, 16, 8, 2);
      fill(ctx, c.stoneLight, 9, 16, 5, 1);
      fill(ctx, c.outline, 4, 20, 16, 2);
      fill(ctx, c.stone, 5, 20, 14, 1);
    }
  }
};

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

export function drawEncounterIcon(ctx, key, x = 0, y = 0, scale = 1) {
  if (!ctx || typeof ctx.save !== 'function' || typeof ctx.restore !== 'function' || typeof ctx.fillRect !== 'function') return false;
  if (!Object.hasOwn(ICONS, key)) return false;

  const px = Number.isFinite(x) ? Math.round(x) : 0;
  const py = Number.isFinite(y) ? Math.round(y) : 0;
  const s = Number.isInteger(scale) && scale > 0 ? scale : 1;

  ctx.save();
  try {
    ctx.translate(px, py);
    if (s !== 1) ctx.scale(s, s);
    ICONS[key].draw(ctx, ICONS[key].colors);
    return true;
  } finally {
    ctx.restore();
  }
}

export const ENCOUNTER_ICON_KEYS = Object.freeze(Object.keys(ICONS));
