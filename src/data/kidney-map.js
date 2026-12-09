// Fifth chapter geometry and landmark positions.
// Two kidney lobes joined by a central passage; structure follows heart-map.
export const KIDNEY_MAP = {
  world: {
    width: 3200,
    height: 2800,
    tile: 40,
    cols: 80,
    rows: 70
  },
  // Stylized double-kidney silhouette: left lobe, central bridge, right lobe.
  // The upper/lower gaps between the lobes are outside the floor.
  outline: [
    [750, 700],
    [1200, 750],
    [1300, 950],
    [1280, 1200],
    [1320, 1300],
    [1780, 1300],
    [1800, 1100],
    [1850, 900],
    [2000, 720],
    [2200, 650],
    [2400, 700],
    [2580, 900],
    [2680, 1150],
    [2650, 1450],
    [2500, 1700],
    [2300, 1880],
    [2100, 1800],
    [1950, 1650],
    [1750, 1600],
    [1450, 1600],
    [1280, 1650],
    [1150, 1850],
    [950, 1900],
    [700, 1750],
    [560, 1500],
    [520, 1200],
    [600, 900]
  ],
  landmarks: [
    { id: 'lm_entrance', kind: 'entrance', name: '肾门回息台', x: 1500, y: 1500, radius: 75 },
    { id: 'lm_spring_left', kind: 'spring', name: '肾泉 · 左', x: 700, y: 1250, radius: 65 },
    { id: 'lm_spring_right', kind: 'spring', name: '肾泉 · 右', x: 2550, y: 1200, radius: 65 },
    { id: 'lm_trial_left', kind: 'trial', name: '肾络左试炼', x: 1000, y: 900, radius: 145 },
    { id: 'lm_trial_right', kind: 'trial', name: '肾络右试炼', x: 2150, y: 750, radius: 145 },
    { id: 'lm_event_1', kind: 'event', name: '肾络岔口', x: 1600, y: 1400, radius: 60 },
    { id: 'lm_event_2', kind: 'event', name: '旧肾诊台', x: 850, y: 1600, radius: 60 },
    { id: 'lm_event_3', kind: 'event', name: '肾盏香案', x: 2350, y: 1700, radius: 60 }
  ],
  bossArena: {
    id: 'lm_boss_arena',
    name: '肾渊深庭',
    x: 2200,
    y: 1350,
    radius: 300
  },
  regions: [
    { id: 'rg_entry', name: '肾门 · 回息廊', note: '入口所在的中央连接通路，左右肾叶在此分岔。' },
    { id: 'rg_left', name: '左肾 · 静息野', note: '左侧肾叶，泉与试炼集中在上下两端。' },
    { id: 'rg_right', name: '右肾 · 动息野', note: '右侧肾叶，Boss 场地与第二个试炼所在。' },
    { id: 'rg_bridge', name: '肾门 · 束脉道', note: '连接左右肾叶的中央通路，宽度约 300 像素。' },
    { id: 'rg_boss', name: '肾渊深庭', note: '半径 300 的 Boss 场地，四周保留至少 30 像素余量。' }
  ],
  spawnPoints: []
};
