// Geometry copied from wb Chapter2 proposal; combat configuration remains unintegrated.
export const LIVER_MAP = {
  "world": {
    "width": 3200,
    "height": 2800,
    "tile": 40,
    "cols": 80,
    "rows": 70
  },
  "outline": [
    [
      520,
      520
    ],
    [
      860,
      300
    ],
    [
      1360,
      250
    ],
    [
      1860,
      240
    ],
    [
      2320,
      300
    ],
    [
      2660,
      520
    ],
    [
      2880,
      880
    ],
    [
      2920,
      1160
    ],
    [
      2840,
      1400
    ],
    [
      2200,
      1520
    ],
    [
      1740,
      1600
    ],
    [
      2280,
      1760
    ],
    [
      2560,
      1960
    ],
    [
      2360,
      2230
    ],
    [
      1980,
      2380
    ],
    [
      1600,
      2440
    ],
    [
      1240,
      2380
    ],
    [
      900,
      2220
    ],
    [
      720,
      1990
    ],
    [
      820,
      1820
    ],
    [
      1520,
      1700
    ],
    [
      1180,
      1540
    ],
    [
      600,
      1430
    ],
    [
      430,
      1120
    ],
    [
      440,
      780
    ]
  ],
  "landmarks": [
    {
      "id": "lm_entrance",
      "kind": "entrance",
      "name": "肝门回息台",
      "x": 1000,
      "y": 2080,
      "radius": 75
    },
    {
      "id": "lm_spring_west",
      "kind": "spring",
      "name": "青蔓泉",
      "x": 650,
      "y": 1250,
      "radius": 65
    },
    {
      "id": "lm_spring_east",
      "kind": "spring",
      "name": "疏木泉",
      "x": 2350,
      "y": 2000,
      "radius": 65
    },
    {
      "id": "lm_trial_west",
      "kind": "trial",
      "name": "藏血小境",
      "x": 1150,
      "y": 780,
      "radius": 145
    },
    {
      "id": "lm_trial_east",
      "kind": "trial",
      "name": "疏泄回廊",
      "x": 2680,
      "y": 1180,
      "radius": 145
    },
    {
      "id": "lm_event_1",
      "kind": "event",
      "name": "枯枝药架",
      "x": 1650,
      "y": 1950,
      "radius": 60
    },
    {
      "id": "lm_event_2",
      "kind": "event",
      "name": "旧脉诊台",
      "x": 1750,
      "y": 1100,
      "radius": 60
    },
    {
      "id": "lm_event_3",
      "kind": "event",
      "name": "藤下香案",
      "x": 2000,
      "y": 1850,
      "radius": 60
    }
  ],
  "bossArena": {
    "id": "lm_boss_arena",
    "name": "肝积深庭",
    "x": 2200,
    "y": 800,
    "radius": 380
  },
  "regions": [
    {
      "id": "rg_lower",
      "name": "下叶 · 回息廊",
      "note": "入口与两段精英前的缓冲区，地面平坦、视野开阔，用来教蔓生。"
    },
    {
      "id": "rg_waist",
      "name": "肝门 · 束脉道",
      "note": "约 340 像素宽的腰部窄道，敌人容易堆叠，是走位压力最高的一段。"
    },
    {
      "id": "rg_upper",
      "name": "上叶 · 疏木野",
      "note": "Boss 前的主战场，事件点与试炼点集中，藤区数量上限在这里最容易被触到。"
    },
    {
      "id": "rg_boss",
      "name": "肝积深庭",
      "note": "半径 380 的 Boss 场地，中心留空，藤区只在外环生成。"
    }
  ],
  "spawnPoints": [
    {
      "id": "sp_elite_stone",
      "name": "结石巢位",
      "x": 1600,
      "y": 1250,
      "radius": 40
    },
    {
      "id": "sp_elite_water",
      "name": "水蛊巢位",
      "x": 2000,
      "y": 2050,
      "radius": 40
    }
  ]
};
