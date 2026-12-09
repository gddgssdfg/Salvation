// Independent heart chapter geometry. Not registered in chapters.js or any UI.
// Structure mirrors src/data/liver-map.js so it can be dropped in later.
export const HEART_MAP = {
  world: {
    width: 3200,
    height: 2800,
    tile: 40,
    cols: 80,
    rows: 70
  },
  // Stylized heart silhouette: two upper lobes, a central cleft at (1600, 560),
  // and a lower point at (1600, 2440). Not an anatomical model.
  outline: [
    [900, 420],
    [1150, 300],
    [1400, 360],
    [1520, 500],
    [1600, 560],
    [1680, 500],
    [1800, 360],
    [2050, 300],
    [2300, 420],
    [2500, 700],
    [2650, 1050],
    [2650, 1400],
    [2450, 1750],
    [2150, 2050],
    [1800, 2280],
    [1600, 2440],
    [1400, 2280],
    [1050, 2050],
    [750, 1750],
    [550, 1400],
    [550, 1050],
    [700, 700]
  ],
  landmarks: [
    { id: 'lm_entrance', kind: 'entrance', name: '心门回息台', x: 1400, y: 2050, radius: 75 },
    { id: 'lm_spring_left', kind: 'spring', name: '心泉 · 左', x: 780, y: 1300, radius: 65 },
    { id: 'lm_spring_right', kind: 'spring', name: '心泉 · 右', x: 2420, y: 1300, radius: 65 },
    { id: 'lm_trial_left', kind: 'trial', name: '心室左试炼', x: 1080, y: 900, radius: 145 },
    { id: 'lm_trial_right', kind: 'trial', name: '心室右试炼', x: 2120, y: 900, radius: 145 },
    { id: 'lm_event_1', kind: 'event', name: '心脉岔口', x: 1600, y: 1750, radius: 60 },
    { id: 'lm_event_2', kind: 'event', name: '旧心诊台', x: 980, y: 1800, radius: 60 },
    { id: 'lm_event_3', kind: 'event', name: '心瓣香案', x: 2220, y: 1800, radius: 60 }
  ],
  bossArena: {
    id: 'lm_boss_arena',
    name: '心渊深庭',
    x: 1600,
    y: 1000,
    radius: 300
  },
  regions: [
    { id: 'rg_entry', name: '心门 · 回息廊', note: '入口与下叶缓冲区，地面较宽，适合第一段教学。' },
    { id: 'rg_left', name: '左心叶 · 静息野', note: '左侧试炼与心泉所在，绕行路线较长。' },
    { id: 'rg_right', name: '右心叶 · 动息野', note: '右侧试炼与心泉所在，靠近 Boss 前的主战场。' },
    { id: 'rg_cleft', name: '心口 · 束脉道', note: '顶部凹口下方的收束段，宽度约 300 像素。' },
    { id: 'rg_boss', name: '心渊深庭', note: '半径 300 的 Boss 场地，四周保留至少 30 像素余量。' }
  ],
  spawnPoints: []
};
