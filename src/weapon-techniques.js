// Each pair changes ordinary attacks for the rest of this run.
export const TECHNIQUES = {
  sword: [
    {id:'inner-orbit',name:'收剑护身',desc:'剑轨半径缩短 25%，每刃伤害提高 25%。',reach:.75,power:1.25},
    {id:'outer-orbit',name:'游龙出圈',desc:'剑轨半径扩大 25%，每刃伤害降低 10%。',reach:1.25,power:.9}
  ],
  blade: [
    {id:'wide-cleave',name:'横扫千军',desc:'挥刀覆盖约 158°，每击伤害降低 12%。',width:1.38,power:.88},
    {id:'heavy-cleave',name:'一线断岳',desc:'挥刀集中在正前方约 71°，每击伤害提高 30%。',width:.62,power:1.3}
  ],
  spear: [
    {id:'broad-thrust',name:'拦江式',desc:'枪路半宽由 28 增至 42，刺击距离缩短 15%。',width:42,reach:.85},
    {id:'long-thrust',name:'穿云式',desc:'刺击距离延长 25%，枪路半宽由 28 收至 18。',width:18,reach:1.25}
  ],
  bow: [
    {id:'piercing-arrow',name:'贯阵箭',desc:'每支箭可多贯穿一个目标，单箭伤害降低 15%。',pierce:1,power:.85},
    {id:'heavy-arrow',name:'满弦重矢',desc:'单箭伤害提高 35%，两轮普攻的间隔延长 25%。',power:1.35,interval:1.25}
  ],
  whisk: [
    {id:'binding-sweep',name:'缠丝扣',desc:'拂扫减速延长至 2.4 秒，范围缩小 20%。',slow:2.4,reach:.8},
    {id:'far-sweep',name:'流云拂',desc:'拂扫范围扩大 25%，减速缩短至 0.7 秒。',slow:.7,reach:1.25}
  ],
  dual: [
    {id:'dash-cut',name:'踏影追斩',desc:'每次成功闪避后，主手环刃在 1.2 秒内伤害提高 50%。',dashWindow:1.2,dashPower:1.5},
    {id:'close-cut',name:'贴身短打',desc:'主手环刃半径缩短 18%，每刃伤害提高 22%。',reach:.82,power:1.22}
  ]
};
