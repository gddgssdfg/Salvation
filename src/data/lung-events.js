// wb v2 integration copy; original retained.
export const LUNG_EVENTS = [
  {
    "id": "lung_event_01",
    "category": "recovery",
    "title": "无人认领的输液架",
    "description": "输液瓶里浮着一点青光。挂在架上的纸条写着：走慢些，也算在恢复。",
    "visualKey": "drip",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "accept",
        "label": "带上输液架",
        "summary": "本局每秒回灵 +0.4，移速 -8",
        "outcomes": [
          {
            "weight": 100,
            "text": "轮子吱呀作响，瓶中的青光却稳稳落进了丹田。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "regen",
                "value": 0.4
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -8
              }
            ]
          }
        ]
      },
      {
        "id": "rest",
        "label": "借架调息",
        "summary": "恢复15灵力，消耗8气血，最低保留1点",
        "outcomes": [
          {
            "weight": 100,
            "text": "你扶着架子缓了一口气。代价不大，但也不是白来的。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 15
              },
              {
                "op": "lose_hp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不碰，继续走",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你绕过输液架，沿着微亮的经络继续前行。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_02",
    "category": "recovery",
    "title": "遗失的病历",
    "description": "夹在石缝里的病历只剩半页，诊断栏被水泡开，只剩一个“静”字。纸页中间鼓起一小块，像夹了东西；背面有人用炭笔补了两行：照做，或者别做一半。",
    "visualKey": "record",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "follow",
        "label": "照方静养",
        "summary": "恢复20气血，扣10灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把病历按回石缝，靠着墙坐了一会儿。起身时脚步轻了些，脑子却有点空。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 20
              },
              {
                "op": "lose_mp",
                "value": 10
              }
            ]
          }
        ]
      },
      {
        "id": "tear",
        "label": "撕下药方",
        "summary": "获得槟榔×1，扣10气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "纸页一撕就碎，碎屑里滚出一小包槟榔。你把它收进袖子，指腹被纸边割了一道。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "lose_hp",
                "value": 10
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不碰，继续走",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把病历留在石缝里，继续沿着经络往前走。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_03",
    "category": "recovery",
    "title": "石缝里的温水",
    "description": "温水从岩缝里一点点渗出来，在石凹里积成一小汪，热气散得很慢。旁边木牌被人翻过来，背面只剩两个字：别贪。",
    "visualKey": "spring",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "drink",
        "label": "饮尽一碗",
        "summary": "恢复22气血，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "水入口有点苦，落到胃里却暖。你站起来时，腿比刚才沉。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 22
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -6
              }
            ]
          }
        ]
      },
      {
        "id": "sip",
        "label": "只沾湿嘴唇",
        "summary": "恢复10气血与8灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "你只润了润嘴唇，凉意顺着喉咙滑下去，胸口松了一线。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 10
              },
              {
                "op": "restore_mp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不再停留",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你绕过水洼，鞋底在石面上留下两道湿痕，很快就干了。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_04",
    "category": "recovery",
    "title": "祠堂里的半盏灯",
    "description": "小祠堂只供着一盏没点完的油灯，灯芯结了两层花。香案抽屉半开着，里面是干净的布条、一小罐药膏，旁边还有一小撮烟丝。",
    "visualKey": "shrine",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "oil",
        "label": "续上灯油",
        "summary": "恢复20灵力，扣6气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "灯芯挑亮的一瞬，屋里暖了起来。你割破指尖滴了一滴血进去，火苗才稳住。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 20
              },
              {
                "op": "lose_hp",
                "value": 6
              }
            ]
          }
        ]
      },
      {
        "id": "smoke",
        "label": "取走一撮烟丝",
        "summary": "获得香烟×1，扣8灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把烟丝收进袖袋，回头再看时，灯已经灭了。",
            "effects": [
              {
                "op": "give_item",
                "item": "smoke",
                "value": 1
              },
              {
                "op": "lose_mp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "退出祠堂",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你替它把门掩上，退到门外。走廊里的风比刚才更凉。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_05",
    "category": "recovery",
    "title": "布包里的草根",
    "description": "有人把晒干的草根包在布里，压在石阶下，布角写着“分三次”。旁边还补了一句：急用就一次吃完，别怪没人提醒。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "split",
        "label": "按三次分服",
        "summary": "恢复12气血与12灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "你按布角写的分量分了三回，草根很柴，嚼到最后满口都是土味。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 12
              },
              {
                "op": "restore_mp",
                "value": 12
              }
            ]
          }
        ]
      },
      {
        "id": "all",
        "label": "一次吃完",
        "summary": "恢复28气血，扣12灵力，防御-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把整包倒进嘴里。胸口热得发胀，手指却开始发麻，握东西有点使不上劲。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 28
              },
              {
                "op": "lose_mp",
                "value": 12
              },
              {
                "op": "add_stat",
                "stat": "armor",
                "value": -1
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "原样包回去",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把布包重新压回石阶下，拍了拍手上的土。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_06",
    "category": "recovery",
    "title": "系在腕上的小铃",
    "description": "小铜铃系在一截木桩上，风一过就响。铃声不吵，倒像有人提醒你该喘口气。木桩下压着字条：摇三下，别摇第四下。",
    "visualKey": "bell",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "ring3",
        "label": "轻摇三下",
        "summary": "恢复15灵力，每秒回灵-0.2",
        "outcomes": [
          {
            "weight": 100,
            "text": "三声之后，铃舌停住了。你确实缓过来一些，只是耳边的静比刚才更明显。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 15
              },
              {
                "op": "add_stat",
                "stat": "regen",
                "value": -0.2
              }
            ]
          }
        ]
      },
      {
        "id": "ring4",
        "label": "多摇一下",
        "summary": "恢复25气血，防御-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "第四声拖得很长。血是热的，皮肉却像被人轻轻掀开了一层。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 25
              },
              {
                "op": "add_stat",
                "stat": "armor",
                "value": -1
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "绕开木桩",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你从铃下走过，没有伸手。铃声响了一阵，自己停了。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_07",
    "category": "combat",
    "title": "夹批的兵谱",
    "description": "一册薄薄的兵谱摊在石桌上，页边全是同一个人写的批注：这里该狠，这里该收。最后一页被撕掉半张，只剩一个收势的图示。",
    "visualKey": "record",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "drill",
        "label": "照着批注练",
        "summary": "武器伤害+2，移速-4",
        "outcomes": [
          {
            "weight": 100,
            "text": "你照着页边的字走了一遍。出手确实更沉，走位却总比划得慢半拍。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 2
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -4
              }
            ]
          }
        ]
      },
      {
        "id": "guard",
        "label": "只练收势",
        "summary": "防御+1，武器伤害-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "你反复练那个收势，直到手臂发酸。护住自己的感觉踏实了，出手反倒收着。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "armor",
                "value": 1
              },
              {
                "op": "add_stat",
                "stat": "damage",
                "value": -1
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "合上册子",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把兵谱合上，压回石桌。批注的字迹在余光里淡了下去。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_08",
    "category": "combat",
    "title": "半开的石门",
    "description": "石门后传来很轻的撞击声，像有人在里面反复练同一招。门上刻着一行小字：进去的人，出来时手会抖。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "push",
        "label": "推门进去",
        "summary": "攻速+8%，扣12气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "门后没有人。你对着空气挥了很久，直到指节被打得发烫。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": 0.08
              },
              {
                "op": "lose_hp",
                "value": 12
              }
            ]
          }
        ]
      },
      {
        "id": "listen",
        "label": "在门外听",
        "summary": "技能倍率+10个百分点，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "你贴着门，把里面的节奏记了下来。再走时，脚下不自觉跟着那个拍子。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.1
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -6
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "从门前绕开",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你从门前绕开，撞击声在背后慢慢低下去，直到听不见。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_09",
    "category": "combat",
    "title": "照不出脸的铜镜",
    "description": "铜镜蒙着一层雾，照不出脸，只照得出手里多握的一件兵器。你抬手，镜中人比你慢半拍，却握得更稳。",
    "visualKey": "mirror",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "stare",
        "label": "与镜中人对视",
        "summary": "武器伤害+3，扣12灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "镜中人的手一直没松。你学着他的握法，灵力顺着掌心被抽走了一截。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 3
              },
              {
                "op": "lose_mp",
                "value": 12
              }
            ]
          }
        ]
      },
      {
        "id": "touch",
        "label": "把手贴上镜面",
        "summary": "攻速-6%，武器伤害+4",
        "outcomes": [
          {
            "weight": 100,
            "text": "镜面冰得刺骨。你抽回手时，指头僵了，握兵器却比先前扎实。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": -0.06
              },
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 4
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "转身离开",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没再看那面镜子，转身走进岔路。身后没有脚步声。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_10",
    "category": "combat",
    "title": "长在刀痕里的草",
    "description": "石壁的刀痕里长出一丛细草，叶脉是暗红的。听说嚼过的人出手更重，可丹田会一直发涩，灵力提不起来。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "chew",
        "label": "嚼一片叶子",
        "summary": "武器伤害+5，每秒回灵-0.3",
        "outcomes": [
          {
            "weight": 100,
            "text": "草汁很涩。你挥了两下兵器，果然更重，丹田却一直泛着涩意，灵力提不起来。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 5
              },
              {
                "op": "add_stat",
                "stat": "regen",
                "value": -0.3
              }
            ]
          }
        ]
      },
      {
        "id": "smear",
        "label": "揉碎涂在手上",
        "summary": "技能倍率+12个百分点，扣10气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "掌心被草汁灼出几道红印。你把灵力推出时，热得不太像自己的。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.12
              },
              {
                "op": "lose_hp",
                "value": 10
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不去碰它",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你绕过那丛草，刀痕在墙上留下一道暗影，像一道没合上的缝。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_11",
    "category": "combat",
    "title": "供着断剑的小龛",
    "description": "小龛里供着半截断剑，剑身上还留着缺口。供台前的蒲团被压出两个浅浅的凹，说明常有人在这里坐很久。",
    "visualKey": "shrine",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "kneel",
        "label": "跪坐片刻",
        "summary": "技能倍率+15个百分点，攻速-10%",
        "outcomes": [
          {
            "weight": 100,
            "text": "你跪了半炷香。起身时，灵力在经脉里走得极顺，手腕却迟迟跟不上。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.15
              },
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": -0.1
              }
            ]
          }
        ]
      },
      {
        "id": "shard",
        "label": "取走断剑残片",
        "summary": "武器伤害+6，防御-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "残片比想象中沉。你把它绑在腕上，出招是狠了，护身的地方也空了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 6
              },
              {
                "op": "add_stat",
                "stat": "armor",
                "value": -1
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "行个礼就走",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你在龛前拱了拱手，没有碰那把断剑。香灰轻轻动了一下。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_12",
    "category": "combat",
    "title": "挂在架上的空瓶",
    "description": "输液架空着，瓶口朝下滴着最后一点水。架身上刻满细小的竖痕，像是有人在这里数着自己还能撑多久。",
    "visualKey": "drip",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "drink",
        "label": "喝完剩下的",
        "summary": "恢复18气血，武器伤害-2",
        "outcomes": [
          {
            "weight": 100,
            "text": "水有点腥。喝下去后伤口不那么疼了，提起兵器时却觉得手里轻了。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 18
              },
              {
                "op": "add_stat",
                "stat": "damage",
                "value": -2
              }
            ]
          }
        ]
      },
      {
        "id": "frame",
        "label": "拆架做配重",
        "summary": "攻速+10%，移速-8",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把铁架拆成两截绑在腕上。出手快了不少，走路却像拖着什么。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": 0.1
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -8
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "放它在那",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你又看了一眼滴水的瓶口，转身走了。水声在背后滴了三下。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_13",
    "category": "exploration",
    "title": "帘后有条近路",
    "description": "布帘后面是一条窄缝，风从里面吹出来，带着潮气。帘子下摆被剪掉一角，剪口很新，像是刚有人钻过去。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "squeeze",
        "label": "直接钻过去",
        "summary": "移速+10，扣8气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "石壁刮着肩膀，你能听见布料被撕开的声音。出来时，前面果然短了一截。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 10
              },
              {
                "op": "lose_hp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "peek",
        "label": "掀帘看一眼",
        "summary": "经验吸收范围+20，扣8灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "你只掀开一角。缝里的气息扑面而来，灵台被撑得发胀。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": 20
              },
              {
                "op": "lose_mp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "走原来的路",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把帘子放回去，沿原来的路继续走，多绕了一段。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_14",
    "category": "exploration",
    "title": "墙上的巡诊表",
    "description": "巡诊表画着这一层的路线，红笔标了几处“别去”。路线旁边另有铅笔字：红圈里的东西，跑得比人快。",
    "visualKey": "record",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "detour",
        "label": "照路线绕行",
        "summary": "移速+8，经验吸收范围-15",
        "outcomes": [
          {
            "weight": 100,
            "text": "你按红线绕开那几处，路是安全了，散落在别处的灵蕴却没捡到。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 8
              },
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": -15
              }
            ]
          }
        ]
      },
      {
        "id": "mark",
        "label": "记下红圈位置",
        "summary": "经验吸收范围+25，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把红圈一个个记进脑子，再走时总往边上多绕两步。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": 25
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -6
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不去看它",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没在图前多停，继续往里走。红笔的字迹留在眼角。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_15",
    "category": "exploration",
    "title": "路口的小铃铛",
    "description": "岔路口挂着一串小铃，风一吹全响。铃绳上系着布条，写着：跟着响的那边走，别跟着不响的。铃下的土被翻过，露出一点油纸角。",
    "visualKey": "bell",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "follow",
        "label": "跟着铃声走",
        "summary": "移速+12，防御-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "响的那条路确实好走。你走得快了，衣服却薄得挡不住风。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 12
              },
              {
                "op": "add_stat",
                "stat": "armor",
                "value": -1
              }
            ]
          }
        ]
      },
      {
        "id": "dig",
        "label": "翻铃下的土",
        "summary": "获得槟榔×1，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "铃下埋着一小包槟榔，像是给过路人的。你挖出来收好，蹲下起身时腿有点麻。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -6
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "走中间那条",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你从两串铃之间穿过去，响声在身后混成一片。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_16",
    "category": "exploration",
    "title": "浅坑里的水",
    "description": "石地上有个浅坑，积着一层水，能照出头顶的经络。水面很静，静到你能听见自己脚步的回声。",
    "visualKey": "spring",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "drink",
        "label": "喝一口再走",
        "summary": "恢复14气血，扣6灵力",
        "outcomes": [
          {
            "weight": 100,
            "text": "水很凉。你直起腰，胸口舒服了些，脑子却像被冻住一瞬。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 14
              },
              {
                "op": "lose_mp",
                "value": 6
              }
            ]
          }
        ]
      },
      {
        "id": "fill",
        "label": "掬水浸湿衣角",
        "summary": "经验吸收范围+25，移速-10",
        "outcomes": [
          {
            "weight": 100,
            "text": "衣角浸了水，沉甸甸地贴着腿。你走不快，但能感觉到周围的灵蕴都往这边靠。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": 25
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -10
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "绕开浅坑",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没碰那水，踩着干处绕了过去，鞋面还是沾了点湿。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_17",
    "category": "exploration",
    "title": "立在岔路的铜镜",
    "description": "铜镜立在岔路正中，镜面压得很低，只照得见脚背。镜框上刻着一行歪字：看清的人走不快，看远的人捡得多。",
    "visualKey": "mirror",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "feet",
        "label": "低头照脚",
        "summary": "移速+10，防御-2",
        "outcomes": [
          {
            "weight": 100,
            "text": "你低头看路，脚步一下变得利落。只是脖颈一直僵着，护身的警觉松了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 10
              },
              {
                "op": "add_stat",
                "stat": "armor",
                "value": -2
              }
            ]
          }
        ]
      },
      {
        "id": "raise",
        "label": "把镜面抬高",
        "summary": "经验吸收范围+18，移速-5",
        "outcomes": [
          {
            "weight": 100,
            "text": "镜面抬起来，远处的东西都映了进去。你边走边看，步子自然慢了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": 18
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -5
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "绕开镜子",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你从镜子侧面走过去，没有往里看。镜面一直朝着地面。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_18",
    "category": "exploration",
    "title": "石阶下的布包",
    "description": "布包塞在石阶下，里面是一小包槟榔和一支烟，还有张字条：路上用得着，别留到出不去。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "betel",
        "label": "只拿槟榔",
        "summary": "获得槟榔×1，经验吸收范围-20",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把槟榔收进袖袋，纸包空了。再抬头时，周围的灵蕴已经飘远。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": -20
              }
            ]
          }
        ]
      },
      {
        "id": "both",
        "label": "两样都拿走",
        "summary": "获得槟榔×1与香烟×1，移速-8",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把纸包整个塞进怀里。东西不多，走起来却总怕它掉出去。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "give_item",
                "item": "smoke",
                "value": 1
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -8
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "放回石阶下",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把布包推回原处，纸角露在石缝外面，被风掀了一下。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_19",
    "category": "chance",
    "title": "镜中的第二个你",
    "description": "铜镜里站着另一个你，穿着同样的病号服，只是手里多一枚铜钱。它把铜钱抛起来又接住，示意你也来一次。",
    "visualKey": "mirror",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "coin",
        "label": "猜一次正面",
        "summary": "60%：武器伤害+4；40%：扣12气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 60,
            "text": "铜钱落回它掌心，正面朝上。镜中人点点头，把这道手感留给了你。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 4
              }
            ]
          },
          {
            "weight": 40,
            "text": "铜钱滚进石缝，镜面一暗，你的手背被什么划了一道。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 12
              }
            ]
          }
        ]
      },
      {
        "id": "hand",
        "label": "伸手进镜",
        "summary": "35%：获得槟榔×1、防御+1；65%：扣12灵力",
        "outcomes": [
          {
            "weight": 35,
            "text": "指尖穿过镜面，抓住的不是铜钱，是一小包槟榔。它在你手里还是温的。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "add_stat",
                "stat": "armor",
                "value": 1
              }
            ]
          },
          {
            "weight": 65,
            "text": "镜面合拢，指尖一凉。你抽回手，灵力被抽走了一截。",
            "effects": [
              {
                "op": "lose_mp",
                "value": 12
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不看镜子",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你从镜前走开，身后的铜钱声停了，镜面又蒙上雾。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_20",
    "category": "chance",
    "title": "铃下的赌注",
    "description": "小铜铃下压着两张纸条，一张写“摇”，一张写“别摇”。风把“摇”吹到你脚边，另一张还压在铃下。",
    "visualKey": "bell",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "ring",
        "label": "伸手摇铃",
        "summary": "50%：恢复20气血与10灵力；50%：扣10气血（最低保留1点）、移速-4",
        "outcomes": [
          {
            "weight": 50,
            "text": "铃声清脆，经络跟着一松，伤口也不那么烫了。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 20
              },
              {
                "op": "restore_mp",
                "value": 10
              }
            ]
          },
          {
            "weight": 50,
            "text": "铃舌卡住，只剩一声闷响。你耳朵嗡了很久，走路都发飘。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 10
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -4
              }
            ]
          }
        ]
      },
      {
        "id": "paper",
        "label": "掀开另一张",
        "summary": "70%：恢复15灵力；30%：扣10灵力",
        "outcomes": [
          {
            "weight": 70,
            "text": "纸条背面还有一行小字：站着别动。你照做了，气息慢慢匀回来。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 15
              }
            ]
          },
          {
            "weight": 30,
            "text": "纸条是空的。铃却自己响了一声，你的灵台跟着一沉。",
            "effects": [
              {
                "op": "lose_mp",
                "value": 10
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "两张都不碰",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把脚边的纸条踢回铃下，继续赶路。铃没有再响。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_21",
    "category": "chance",
    "title": "门缝里的手",
    "description": "石门只开了一线，门缝里伸出一只手，掌心朝上，像在等什么。门框被摸得发亮，不知多少人在这里停过。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "coin",
        "label": "朝掌心呵气",
        "summary": "55%：恢复25气血；45%：扣15气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 55,
            "text": "那只手抖了一下，缩回门缝里，落下两颗药丸。你捡起来吞下，胸口热了一阵。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 25
              }
            ]
          },
          {
            "weight": 45,
            "text": "那只手抓住你的手腕，捏了一下才松开。指印很久没退。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 15
              }
            ]
          }
        ]
      },
      {
        "id": "hand",
        "label": "把手贴上去",
        "summary": "40%：攻速+8%；60%：攻速-6%",
        "outcomes": [
          {
            "weight": 40,
            "text": "那只手替你按了按虎口。筋络一下通了，出手比刚才利落。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": 0.08
              }
            ]
          },
          {
            "weight": 60,
            "text": "指尖发麻，半天抬不起来。你甩了很久手，还是僵。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": -0.06
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "抽身退开",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你后退两步，那只手慢慢缩回门缝，石门仍只开一线。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_22",
    "category": "chance",
    "title": "香案上的三支香",
    "description": "香案上插着三支没点的香，香脚压着一张纸：点一支，问一件事。纸角还写着：一支一问，问完就散。",
    "visualKey": "shrine",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "one",
        "label": "只点一支",
        "summary": "60%：技能倍率+10个百分点；30%：恢复15灵力；10%：扣18气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 60,
            "text": "青烟直上去，又落回你眉心。招式在脑子里忽然清楚了一层。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.1
              }
            ]
          },
          {
            "weight": 30,
            "text": "香烧得很快，烟气钻进鼻腔，灵台一阵清凉。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 15
              }
            ]
          },
          {
            "weight": 10,
            "text": "香从中间断成两截。你的鼻血滴在香案上，很久才停。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 18
              }
            ]
          }
        ]
      },
      {
        "id": "three",
        "label": "三支一起点",
        "summary": "45%：技能倍率+15个百分点、武器伤害+2；55%：扣20灵力、移速-6",
        "outcomes": [
          {
            "weight": 45,
            "text": "三缕烟拧成一股。你听见有人在你耳边说了一句什么，招式跟着变了形。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.15
              },
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 2
              }
            ]
          },
          {
            "weight": 55,
            "text": "烟全灭了。屋里暗下来，你扶着香案站起来，腿是软的。",
            "effects": [
              {
                "op": "lose_mp",
                "value": 20
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -6
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "把香放回去",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没动那三支香，退出了祠堂。门外的风把香灰吹散了。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_23",
    "category": "chance",
    "title": "架上的最后一瓶",
    "description": "输液架上挂着最后一瓶，瓶身没有标签，只在瓶底画了一个问号。架子旁有人用指甲刻了一行字：喝一半，剩下的一半看运气。",
    "visualKey": "drip",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "half",
        "label": "先喝一半",
        "summary": "65%：恢复18气血；35%：扣8气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 65,
            "text": "苦味散开，胸口松了一截。你把瓶子放回架上时，手不抖了。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 18
              }
            ]
          },
          {
            "weight": 35,
            "text": "胃里翻了一下。你扶着架子等那股劲过去，嘴角泛苦。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "whole",
        "label": "整瓶喝下",
        "summary": "50%：恢复30气血与25灵力；35%：恢复15气血、移速-8；15%：扣20气血（最低保留1点）与15灵力",
        "outcomes": [
          {
            "weight": 50,
            "text": "整瓶下去，血和灵力一起涨了回来。你甚至觉得能一口气跑到最里面。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 30
              },
              {
                "op": "restore_mp",
                "value": 25
              }
            ]
          },
          {
            "weight": 35,
            "text": "喝到最后一口有些沉。人是缓过来了，脚底却像灌了铅。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 15
              },
              {
                "op": "add_stat",
                "stat": "speed",
                "value": -8
              }
            ]
          },
          {
            "weight": 15,
            "text": "瓶子从手里滑下去。你跪在地上吐了很久，眼前一阵阵发黑。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 20
              },
              {
                "op": "lose_mp",
                "value": 15
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "放回架上",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把瓶子挂回架上，继续往里走。瓶底的问号朝着墙。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "lung_event_24",
    "category": "chance",
    "title": "水面下的东西",
    "description": "泉眼不大，水底沉着几样看不清的东西。水面偶尔鼓起一个泡，泡破了，就有一丝凉气往上冒。",
    "visualKey": "spring",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "grab",
        "label": "伸手去捞",
        "summary": "40%：获得槟榔×1与香烟×1；60%：扣10气血（最低保留1点）与8灵力",
        "outcomes": [
          {
            "weight": 40,
            "text": "你摸到一个油纸包，里面是槟榔和一支烟，居然没湿。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "give_item",
                "item": "smoke",
                "value": 1
              }
            ]
          },
          {
            "weight": 60,
            "text": "水底的凉气顺着胳膊爬上来。你抽回手，指尖已经没了知觉。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 10
              },
              {
                "op": "lose_mp",
                "value": 8
              }
            ]
          }
        ]
      },
      {
        "id": "wash",
        "label": "捧水洗脸",
        "summary": "50%：恢复20灵力；30%：移速+6；20%：扣12气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 50,
            "text": "凉水泼在脸上，灵台一下清了，连呼吸都顺了。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 20
              }
            ]
          },
          {
            "weight": 30,
            "text": "水顺着脖颈流进衣领，你打了个激灵，脚步轻快起来。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 6
              }
            ]
          },
          {
            "weight": 20,
            "text": "水里像有细沙。你揉了半天眼睛，脸被自己搓得发烫。",
            "effects": [
              {
                "op": "lose_hp",
                "value": 12
              }
            ]
          }
        ]
      },
      {
        "id": "leave",
        "label": "不碰泉水",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你蹲下看了一眼，还是站起来走了。水面又冒起一个泡。",
            "effects": []
          }
        ]
      }
    ]
  }
];
