const entries = [
  [
    "入夜的粥摊",
    "灶火已经灭了，瓦罐贴着一张手写的忌口单。",
    "喝半碗",
    "恢复18气血，消耗8灵力",
    "温粥顺着喉咙落下，耳边的杂声也低了。",
    [
      {
        "op": "restore_hp",
        "value": 18
      },
      {
        "op": "lose_mp",
        "value": 8
      }
    ]
  ],
  [
    "秤盘上的砝码",
    "黄铜秤砣下面压着一片护腕，拿起它便要替秤盘承重。",
    "戴上护腕",
    "防御 +1，气血 -9",
    "腕带扣紧，铜秤终于平了。",
    [
      {
        "op": "add_stat",
        "stat": "armor",
        "value": 1
      },
      {
        "op": "lose_hp",
        "value": 9
      }
    ]
  ],
  [
    "晒谷场",
    "谷堆里伸出一截布带，尽头系着磨破的鞋。",
    "换上布鞋",
    "移速 +8，灵力 -8",
    "鞋底还粘着谷壳，落脚比之前轻了些。",
    [
      {
        "op": "add_stat",
        "stat": "speed",
        "value": 8
      },
      {
        "op": "lose_mp",
        "value": 8
      }
    ]
  ],
  [
    "值夜的药碾",
    "旧药碾旁留着一个纸包，封口上印着指痕。",
    "碾开陈皮",
    "恢复20灵力，气血 -6",
    "陈皮的苦味散去，你认出了通往脾门的路。",
    [
      {
        "op": "restore_mp",
        "value": 20
      },
      {
        "op": "lose_hp",
        "value": 6
      }
    ]
  ],
  [
    "砂轮下的刃口",
    "石台上有一道磨得发亮的凹槽，刚好容下你的兵器。",
    "推一圈砂轮",
    "伤害 +2，灵力 -12",
    "一线细砂落下，刃口重新露了出来。",
    [
      {
        "op": "add_stat",
        "stat": "damage",
        "value": 2
      },
      {
        "op": "lose_mp",
        "value": 12
      }
    ]
  ]
];

// Each site offers a trade and a free exit using the shared encounter rules.
export const SPLEEN_EVENTS = entries.map(([title,description,label,summary,text,effects],i)=>({
  id:'spleen_event_'+(i+1), category:'trade', title, description, visualKey:'herb', weight:1, oncePerRun:true,
  choices:[
    {id:'accept',label,summary,outcomes:[{weight:100,text,effects}]},
    {id:'leave',label:'继续赶路',summary:'无变化',outcomes:[{weight:100,text:'你记下了这处路标。',effects:[]}]}
  ]
}));
