// Five-chapter boss appearance and warning cue candidates.
// Return shape matches sound.js: [noteIndex, duration, delay, octave, gain, wave].

const BOSS_CUES = {
  lung: {
    boss: [
      [0, 0.22, 0, 0.5, 0.03, 'triangle'],
      [2, 0.18, 0.16, 0.5, 0.028, 'sine'],
      [0, 0.26, 0.34, 0.5, 0.032, 'triangle']
    ],
    warnings: {
      lungPulse:[[1,.13,0,.5,.028,'triangle'],[1,.11,.17,1,.023,'triangle']]
    }
  },
  liver: {
    boss: [
      [0, 0.24, 0, 0.5, 0.032, 'sawtooth'],
      [3, 0.2, 0.18, 0.5, 0.028, 'sawtooth'],
      [0, 0.24, 0.38, 0.5, 0.03, 'triangle']
    ],
    warnings: {
      barrage:[[2,.07,0,1,.022,'square'],[2,.07,.1,1,.019,'square']],
      ring:[[2,.18,0,.5,.025,'triangle'],[0,.18,.14,.5,.020,'sine']],
      boss: [
        [0, 0.08, 0, 0.5, 0.024, 'square'],
        [3, 0.12, 0.08, 0.5, 0.022, 'sawtooth']
      ]
    }
  },
  heart: {
    boss: [
      [0, 0.14, 0, 0.5, 0.034, 'sine'],
      [0, 0.12, 0.22, 0.5, 0.028, 'sine'],
      [2, 0.2, 0.4, 1, 0.022, 'triangle']
    ],
    warnings: {
      heartbeat: [
        [0, 0.1, 0, 0.5, 0.026, 'sine'],
        [0, 0.09, 0.14, 0.5, 0.022, 'sine']
      ]
    }
  },
  spleen: {
    boss: [
      [0, 0.28, 0, 0.5, 0.036, 'triangle'],
      [1, 0.18, 0.2, 0.5, 0.026, 'square'],
      [1, 0.12, 0.4, 0.5, 0.02, 'sine']
    ],
    warnings: {
      earthfall: [
        [0, 0.08, 0, 0.5, 0.028, 'square'],
        [1, 0.12, 0.1, 0.5, 0.022, 'triangle']
      ]
    }
  },
  kidney: {
    boss: [
      [1, 0.2, 0, 0.5, 0.028, 'sine'],
      [2, 0.2, 0.16, 0.5, 0.03, 'sine'],
      [4, 0.22, 0.32, 0.5, 0.032, 'sine']
    ],
    warnings: {
      flood: [
        [1, 0.12, 0, 0.5, 0.024, 'sine'],
        [4, 0.16, 0.1, 0.5, 0.026, 'sine']
      ],
      ebb: [
        [4, 0.12, 0, 0.5, 0.024, 'sine'],
        [1, 0.16, 0.1, 0.5, 0.026, 'sine']
      ]
    }
  }
};

export const BOSS_CUE_CHAPTERS = Object.freeze(Object.keys(BOSS_CUES));

function clone(cue) {
  return cue.map((note) => [...note]);
}

export function bossCue(chapter, event) {
  if (!Object.hasOwn(BOSS_CUES, chapter)) return [];
  if (!event || typeof event.type !== 'string') return [];
  const chapterCues = BOSS_CUES[chapter];

  if (event.type === 'boss') {
    return event.kind === 'boss' ? clone(chapterCues.boss) : [];
  }
  if (event.type === 'enemyWarning') {
    if (!Object.hasOwn(chapterCues.warnings,event.kind)) return [];
    const cue = chapterCues.warnings[event.kind];
    return cue ? clone(cue) : [];
  }
  return [];
}
