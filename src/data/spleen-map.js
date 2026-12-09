// Fourth chapter: traversable spleen outline and landmark positions.
// Structure follows heart-map/liver-map; routes are an extra field for this batch.
export const SPLEEN_MAP = {
  world: {
    width: 3200,
    height: 2800,
    tile: 40,
    cols: 80,
    rows: 70
  },
  // Long arc / bean-like spleen silhouette with a concave hilum on the medial side.
  // Stylized game space, not an anatomical model.
  outline: [
    [650, 1950],
    [850, 2180],
    [1200, 2330],
    [1600, 2380],
    [2000, 2330],
    [2350, 2150],
    [2600, 1880],
    [2750, 1500],
    [2800, 1100],
    [2700, 800],
    [2450, 650],
    [2100, 600],
    [1750, 620],
    [1450, 720],
    [1200, 900],
    [1050, 1100],
    [1150, 1300],
    [1000, 1420],
    [850, 1350],
    [780, 1150],
    [700, 1400],
    [650, 1650]
  ],
  landmarks: [
    { id: 'lm_entrance', kind: 'entrance', name: '脾门回息台', x: 900, y: 2000, radius: 75 },
    { id: 'lm_spring_left', kind: 'spring', name: '脾泉 · 左', x: 750, y: 1600, radius: 65 },
    { id: 'lm_spring_right', kind: 'spring', name: '脾泉 · 右', x: 2400, y: 1950, radius: 65 },
    { id: 'lm_trial_left', kind: 'trial', name: '脾络左试炼', x: 1450, y: 950, radius: 145 },
    { id: 'lm_trial_right', kind: 'trial', name: '脾络右试炼', x: 2500, y: 1500, radius: 145 },
    { id: 'lm_event_1', kind: 'event', name: '脾络岔口', x: 1600, y: 1450, radius: 60 },
    { id: 'lm_event_2', kind: 'event', name: '旧脾诊台', x: 1150, y: 1950, radius: 60 },
    { id: 'lm_event_3', kind: 'event', name: '脾瓣香案', x: 2000, y: 2050, radius: 60 }
  ],
  bossArena: {
    id: 'lm_boss_arena',
    name: '脾渊深庭',
    x: 2150,
    y: 1050,
    radius: 300
  },
  regions: [
    { id: 'rg_entry', name: '脾门 · 回息廊', note: '入口与下弧缓冲区，地面较宽，适合第一段教学。' },
    { id: 'rg_upper', name: '上弧 · 静息野', note: '左上长弧与脾络试炼所在，路线较长。' },
    { id: 'rg_lower', name: '下弧 · 动息野', note: '右下长弧与右泉所在，靠近 Boss 前的主战场。' },
    { id: 'rg_hilum', name: '脾门 · 束脉道', note: '内侧凹口旁的收束段，宽度约 260 像素。' },
    { id: 'rg_boss', name: '脾渊深庭', note: '半径 300 的 Boss 场地，四周保留至少 30 像素余量。' }
  ],
  // Two lanes share entrance and boss endpoints, then diverge/rejoin: a playable loop.
  routes: [
    {
      id: 'route_upper',
      name: '上弧路线',
      waypoints: [
        [900, 2000], [1150, 1700], [1400, 1450], [1550, 1150],
        [1600, 900], [1900, 850], [2100, 950], [2150, 1050]
      ]
    },
    {
      id: 'route_lower',
      name: '下弧路线',
      waypoints: [
        [900, 2000], [1200, 2050], [1600, 2100], [2000, 2050],
        [2350, 1850], [2400, 1500], [2300, 1250], [2150, 1050]
      ]
    }
  ],
  spawnPoints: []
};
