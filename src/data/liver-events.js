// Integration copy of wb LiverEvents; original delivery remains unchanged.
export const LIVER_EVENTS = [
  {
    "id": "liver_event_01",
    "category": "recovery",
    "title": "藤桥下的水声",
    "description": "藤桥底下的水在响，却看不见水面。桥头挂着一只旧水瓢，柄上刻着：喝三口，别多。",
    "visualKey": "spring",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "sip3",
        "label": "喝三口",
        "summary": "恢复18气血，扣8灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "水有股土腥味。你咽下去，胸口热了一线，脑子却慢了半拍。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 18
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
        "id": "rinse",
        "label": "只漱口",
        "summary": "恢复12灵力，扣6气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "你含着水漱了两下就吐掉。凉意留在齿间，胃里空了一瞬。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 12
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
        "id": "leave",
        "label": "不碰水瓢",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把水瓢挂回去，继续沿藤桥往前走。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_02",
    "category": "recovery",
    "title": "枝上的药囊",
    "description": "枝头挂着一只布囊，囊口系着红线，布面写着“饭后”。风一吹，里面的东西沙沙响。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "half",
        "label": "嚼半囊",
        "summary": "恢复24气血，扣10灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "药末很干，嚼到后面满口苦味。伤口不那么疼了，眼前却发花。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 24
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
        "id": "take",
        "label": "整囊收走",
        "summary": "获得槟榔×1（上限9），扣8气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把布囊塞进袖子里，绳头抽紧时勒了手腕一下，留下道红痕。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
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
        "label": "挂回枝头",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没有解那根红线，布囊在枝头轻轻晃。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_03",
    "category": "recovery",
    "title": "缠藤的旧椅",
    "description": "一张旧藤椅被藤蔓缠住，椅背磨得发亮。坐上去会陷下去一点，像是有人替你留着。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "sit",
        "label": "坐一会儿",
        "summary": "恢复20气血，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "藤条在背后吱呀响。你确实缓过来了，起身时腿却有些沉。",
            "effects": [
              {
                "op": "restore_hp",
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
        "id": "strip",
        "label": "拆藤条做绑带",
        "summary": "防御+1，扣10气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "藤条勒紧小臂，血被挤得发麻，护身的感觉却实在。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "armor",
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
        "label": "不坐了",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你绕开藤椅，椅面慢慢弹回原样。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_04",
    "category": "recovery",
    "title": "石臼里的根须",
    "description": "石臼里泡着几截根须，水色发青。臼沿刻着一行小字：嚼根，别喝汤。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "chew",
        "label": "嚼根须",
        "summary": "每秒回灵+0.3，移速-5",
        "outcomes": [
          {
            "weight": 100,
            "text": "根须又韧又涩。你嚼了很久，津液慢慢变多，走路却有些拖。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "regen",
                "value": 0.3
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
        "id": "mash",
        "label": "捣碎敷手",
        "summary": "恢复14气血，扣8灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "药泥敷在虎口上，凉得刺骨。伤口收了口，灵力也跟着散了些。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 14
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
        "label": "把石臼盖回去",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你盖上石臼，青色的水光被压在下面。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_05",
    "category": "combat",
    "title": "树瘤里的断刃",
    "description": "树瘤里嵌着半截断刃，刃口朝外，像长在木头里的牙。旁边的树皮被磨得很滑。",
    "visualKey": "record",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "pull",
        "label": "拔出残刃",
        "summary": "伤害+3，扣10气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "断刃出来时带出一线木屑。你的掌心被割开，握上去却意外顺手。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 3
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
        "id": "knock",
        "label": "把残刃敲回去",
        "summary": "防御+1，伤害-2，移速-4",
        "outcomes": [
          {
            "weight": 100,
            "text": "你用石头把断刃敲回原处，震得整条手臂发麻。护身稳了，出手也钝了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "armor",
                "value": 1
              },
              {
                "op": "add_stat",
                "stat": "damage",
                "value": -2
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
        "id": "leave",
        "label": "绕开树瘤",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你从树瘤旁走过去，断刃还在木头里反光。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_06",
    "category": "combat",
    "title": "旧弓弦",
    "description": "一截旧弓弦绕在枝上，弦身发乌，摸上去还有弹性。旁边挂着半片木牌：换弦的人自己收好。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "restring",
        "label": "换上弦",
        "summary": "当前攻速×1.08（乘算），扣12灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "弦上新的时候发出很轻的一声。你拉了两下，手腕比先前轻快。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": 0.08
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
        "id": "pocket",
        "label": "收进怀里",
        "summary": "技能倍率+10个百分点，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "弦绕成一团塞进衣襟。走起路来总硌着肋骨，施术时却顺了不少。",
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
        "label": "留给下一个人",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没有解那截弦，木牌在风里翻了个面。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_07",
    "category": "combat",
    "title": "苔上的拳印",
    "description": "石壁上有一排拳印，深浅不一，苔藓只长在浅的那几个上。最深的那个还留着指节的形状。",
    "visualKey": "record",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "drill",
        "label": "照着打",
        "summary": "伤害+4，技能倍率-10个百分点，每秒回灵-0.2",
        "outcomes": [
          {
            "weight": 100,
            "text": "你对着石壁打到指节发热。拳是重了，运起灵力来却总差一口气。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 4
              },
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": -0.1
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
        "id": "rub",
        "label": "只揉手腕",
        "summary": "当前攻速×1.06（乘算），防御-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把手腕揉开，骨头响了一声。出手快了，护身的架子却散了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": 0.06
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
        "label": "看完就走",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你数了数拳印，转身离开石壁。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_08",
    "category": "combat",
    "title": "断藤上的铜铃",
    "description": "一截断藤上挂着铜铃，铃身有裂纹，铃舌却完好。风过时只响半声，像被谁掐住了。",
    "visualKey": "bell",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "ring",
        "label": "摇铃",
        "summary": "技能倍率+12个百分点，扣10气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "铃声只响了半截，你的耳膜却跟着震了一下。术法的路子忽然清楚。",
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
        "id": "tongue",
        "label": "摘下铃舌",
        "summary": "获得香烟×1（上限9），扣8灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "铃舌比看上去沉。你把它收进袖袋，铜铃彻底哑了。",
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
        "label": "让它继续哑着",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没有碰那只铃，风又吹了一下，还是半声。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_09",
    "category": "exploration",
    "title": "藤蔓搭的近道",
    "description": "两丛藤蔓在石壁间搭出一条窄缝，缝里透风。藤条上有新折断的痕迹，断口还湿着。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "squeeze",
        "label": "钻过去",
        "summary": "移速+9，扣8气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "藤刺刮过肩膀，衣服被勾出几道线头。钻出来时，前面的路确实短了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 9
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
        "id": "cut",
        "label": "砍开藤蔓",
        "summary": "吸收范围+20，扣8灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "你砍断几根主藤，藤蔓塌下去，露出后面散落的灵蕴。",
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
        "label": "绕大路",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你退回去走大路，藤缝在身后合拢了一点。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_10",
    "category": "exploration",
    "title": "倒下的枯木",
    "description": "一棵枯木横在路中间，树皮已经剥落。从上面翻过去能省一段路，绕开则要贴着石壁走。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "climb",
        "label": "翻过去",
        "summary": "移速+8，防御-1",
        "outcomes": [
          {
            "weight": 100,
            "text": "你踩着树干翻过去，落地时崴了一下。路是近了，护身的劲也散了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 8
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
        "id": "detour",
        "label": "绕行",
        "summary": "吸收范围+18，移速-5",
        "outcomes": [
          {
            "weight": 100,
            "text": "你贴着石壁绕开，脚步慢，倒把墙角散落的灵蕴都看在了眼里。",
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
        "label": "原路返回",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你退回路口，枯木上的裂纹在余光里发白。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_11",
    "category": "exploration",
    "title": "苔滑的石阶",
    "description": "石阶往下，苔藓长得厚，踩上去发滑。阶边有一道被手磨亮的石棱，说明常有人扶着走。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "hurry",
        "label": "快步下阶",
        "summary": "移速+12，扣6气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 100,
            "text": "你两步并作一步往下冲，最后一级滑了半脚，脚踝磕在石棱上。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 12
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
        "id": "hold",
        "label": "扶墙慢走",
        "summary": "防御+1，移速-4",
        "outcomes": [
          {
            "weight": 100,
            "text": "你扶着石棱一级级走，掌心被磨得发热。走得慢，倒也稳当。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "armor",
                "value": 1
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
        "id": "leave",
        "label": "绕开石阶",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你绕到石阶侧面，苔藓在脚下发出轻响。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_12",
    "category": "exploration",
    "title": "岔路口的木牌",
    "description": "岔路口立着两块木牌，一块写着“近”，一块写着“多”。木牌下面的土都被踩实了。",
    "visualKey": "record",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "follow",
        "label": "按牌走",
        "summary": "吸收范围+22，移速-6",
        "outcomes": [
          {
            "weight": 100,
            "text": "你按着“多”的方向走，路远，灵蕴却一串接一串地撞进怀里。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "magnet",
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
        "id": "reverse",
        "label": "反着走",
        "summary": "移速+9，吸收范围-15",
        "outcomes": [
          {
            "weight": 100,
            "text": "你偏走“近”的那条，脚下生风，路边的光点却一个个落在身后。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "speed",
                "value": 9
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
        "id": "leave",
        "label": "摘下木牌",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把两块木牌都摘下来靠在树根上，选了第三条路。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_13",
    "category": "chance",
    "title": "藤下的木骰",
    "description": "藤下埋着半枚木骰，点数已经被磨平。旁边压着一张纸：掷一次，别掷第二次。",
    "visualKey": "shrine",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "roll",
        "label": "掷一次",
        "summary": "55%：伤害+4；45%：扣12气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 55,
            "text": "木骰在地上转了两圈，停在一个深坑上。你捏了捏拳头，手感沉了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 4
              }
            ]
          },
          {
            "weight": 45,
            "text": "木骰滚进藤根里。你去捡，手背被什么划开一道口子。",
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
        "id": "pocket",
        "label": "收进袋里",
        "summary": "60%：获得槟榔×1（上限9）；40%：扣10灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 60,
            "text": "你掰开藤根，里面卡着一小包槟榔，纸都潮了。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              }
            ]
          },
          {
            "weight": 40,
            "text": "木骰是空的。你捏碎它时，一股涩气冲上来，灵力散了一截。",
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
        "label": "不掷",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把木骰留在藤根下，纸被风掀起来一角。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_14",
    "category": "chance",
    "title": "胆汁色的水洼",
    "description": "石凹里积着一汪水，颜色发黄，凑近能闻到苦味。水面上浮着一层很薄的油光。",
    "visualKey": "spring",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "drink",
        "label": "喝一口",
        "summary": "65%：恢复20气血；35%：扣10灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 65,
            "text": "苦味从舌根一直压到胃里。你打了个嗝，胸口松了一截。",
            "effects": [
              {
                "op": "restore_hp",
                "value": 20
              }
            ]
          },
          {
            "weight": 35,
            "text": "水在喉咙里打个转就变味了。你干呕了两声，灵力散了一截。",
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
        "id": "wash",
        "label": "洗手",
        "summary": "50%：防御+1；50%：扣8气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 50,
            "text": "水痕干了以后，手上留着一层薄薄的涩，像戴了层旧皮。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "armor",
                "value": 1
              }
            ]
          },
          {
            "weight": 50,
            "text": "指缝里突然刺疼。你抽回手，皮肤已经被泡得发红。",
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
        "id": "leave",
        "label": "绕开水洼",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没碰那汪水，苦味在身后淡下去。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_15",
    "category": "chance",
    "title": "树洞里的药瓶",
    "description": "树洞里卡着一只小瓷瓶，瓶口塞着布。伸手够得着，但树洞边缘的木刺朝里长。",
    "visualKey": "herb",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "reach",
        "label": "伸手去够",
        "summary": "45%：获得槟榔×1（上限9）、恢复10气血；55%：扣12气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 45,
            "text": "指尖勾到瓶口，带出一小包槟榔。手臂被木刺划了几道，不深。",
            "effects": [
              {
                "op": "give_item",
                "item": "betel",
                "value": 1
              },
              {
                "op": "restore_hp",
                "value": 10
              }
            ]
          },
          {
            "weight": 55,
            "text": "木刺扎进小臂。你抽回手，瓶子还在里面，血已经渗到袖口。",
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
        "id": "shake",
        "label": "摇一摇",
        "summary": "70%：恢复15灵力；30%：扣10灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 70,
            "text": "瓶里响了两声，滚出一粒丸药。你捻碎闻了闻，灵台清了一线。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 15
              }
            ]
          },
          {
            "weight": 30,
            "text": "瓶子碎了。碎瓷扎进指腹，你捏着手站了很久。",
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
        "label": "不去够",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你看了看洞口朝里的木刺，收回手走了。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_16",
    "category": "chance",
    "title": "藤上的旧铃",
    "description": "藤上挂着一只旧铃，铃身被雨泡得发黑。铃绳打了三个结，像是有人特意系紧的。",
    "visualKey": "bell",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "ring1",
        "label": "摇一下",
        "summary": "50%：当前攻速×1.08（乘算）；50%：当前攻速×0.94（乘算）",
        "outcomes": [
          {
            "weight": 50,
            "text": "铃声很短。你甩了甩手腕，动作比刚才轻。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "attackSpeedPct",
                "value": 0.08
              }
            ]
          },
          {
            "weight": 50,
            "text": "铃响得发闷。手腕跟着一沉，抬起来时慢了半拍。",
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
        "id": "ring3",
        "label": "摇三下",
        "summary": "35%：技能倍率+15个百分点；65%：扣15灵力（最低保留0点）",
        "outcomes": [
          {
            "weight": 35,
            "text": "三声叠在一起，你的指尖跟着发麻。术法的路子忽然通了。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.15
              }
            ]
          },
          {
            "weight": 65,
            "text": "第三声没响出来。你按住耳朵，灵力顺着耳鸣散了出去。",
            "effects": [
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
        "label": "把结解开",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你解开一个结，铃绳松了，铃却没有响。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_17",
    "category": "chance",
    "title": "石门缝的风",
    "description": "石门只开了一线，缝里往外吹风，带着土腥味。门缝下沿有一道被踩出的浅坑。",
    "visualKey": "gate",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "peek",
        "label": "探头去看",
        "summary": "60%：吸收范围+25；40%：扣15气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 60,
            "text": "缝里很暗，但你能感觉到灵蕴的流向。退回来时，眼前亮了一层。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "magnet",
                "value": 25
              }
            ]
          },
          {
            "weight": 40,
            "text": "门缝里突然一暗。你后退不及，额头撞在石棱上，眼前发花。",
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
        "id": "reach",
        "label": "伸手进去",
        "summary": "40%：伤害+5；60%：防御-1",
        "outcomes": [
          {
            "weight": 40,
            "text": "你摸到一枚温热的石片，握在手里正合虎口。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "damage",
                "value": 5
              }
            ]
          },
          {
            "weight": 60,
            "text": "指尖被什么咬了一口。你抽回手，护身的劲散了一半。",
            "effects": [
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
        "label": "把门推上",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你把石门推回一线，风声低了下去。",
            "effects": []
          }
        ]
      }
    ]
  },
  {
    "id": "liver_event_18",
    "category": "chance",
    "title": "铜镜里的肝叶",
    "description": "铜镜里映着一片肝叶，纹路比石头上的更深。你抬手，镜里的叶子也跟着抖了一下。",
    "visualKey": "mirror",
    "weight": 1,
    "oncePerRun": true,
    "choices": [
      {
        "id": "look",
        "label": "照一下",
        "summary": "55%：技能倍率+10个百分点；45%：扣18气血（最低保留1点）",
        "outcomes": [
          {
            "weight": 55,
            "text": "镜里的叶脉亮了一瞬。你再看自己的手，指节上多了层薄光。",
            "effects": [
              {
                "op": "add_stat",
                "stat": "skillPower",
                "value": 0.1
              }
            ]
          },
          {
            "weight": 45,
            "text": "镜面一暗，你被什么从里往外拽了一下。鼻血流到下巴。",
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
        "id": "cover",
        "label": "盖住镜子",
        "summary": "50%：恢复20灵力；50%：移速-8",
        "outcomes": [
          {
            "weight": 50,
            "text": "你把布盖上去。黑暗里，灵力慢慢回到身上。",
            "effects": [
              {
                "op": "restore_mp",
                "value": 20
              }
            ]
          },
          {
            "weight": 50,
            "text": "布被镜面吸住。你扯开时，脚底像生了根，走起来发滞。",
            "effects": [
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
        "label": "不照",
        "summary": "无变化",
        "outcomes": [
          {
            "weight": 100,
            "text": "你没有走近铜镜，镜里的叶子慢慢垂下去。",
            "effects": []
          }
        ]
      }
    ]
  }
];
