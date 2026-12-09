// Heart chapter event pool. Same protocol as LUNG_EVENTS / LIVER_EVENTS.
// Pure data: no functions, no new effect operations.
export const HEART_EVENTS = [
  {
    id: 'heart_event_01',
    category: 'recovery',
    title: '心瓣下的温水',
    description: '心瓣底下积着一小汪温水，水面随着心跳轻轻起伏。水边压着一只缺口瓷碗，碗底写着：只喝三口。',
    visualKey: 'spring',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'sip3', label: '喝三口', summary: '恢复19气血，扣8灵力（最低保留0点）', outcomes: [
        { weight: 100, text: '水是温的，带着一点铁锈味。你咽下去，胸口热了一线，脑子却慢半拍。', effects: [
          { op: 'restore_hp', value: 19 }, { op: 'lose_mp', value: 8 }
        ] }
      ] },
      { id: 'rinse', label: '只润唇', summary: '恢复13灵力，扣6气血（最低保留1点）', outcomes: [
        { weight: 100, text: '你只让水沾了沾嘴唇。凉意留在齿间，胃里空了一瞬。', effects: [
          { op: 'restore_mp', value: 13 }, { op: 'lose_hp', value: 6 }
        ] }
      ] },
      { id: 'leave', label: '不碰瓷碗', summary: '无变化', outcomes: [
        { weight: 100, text: '你把瓷碗扣回原处，水面又慢慢平了。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_02',
    category: 'recovery',
    title: '靠心口的旧藤椅',
    description: '一张藤椅靠在心口似的凹壁上，椅背被磨得发亮。坐下去会轻轻陷，像有人替你按着脉。',
    visualKey: 'herb',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'sit', label: '坐一会儿', summary: '恢复21气血，移速-6', outcomes: [
        { weight: 100, text: '藤条在背后吱呀响。你确实缓过来了，起身时腿却有些沉。', effects: [
          { op: 'restore_hp', value: 21 }, { op: 'add_stat', stat: 'speed', value: -6 }
        ] }
      ] },
      { id: 'strip', label: '拆藤条做绑带', summary: '防御+1，扣10气血（最低保留1点）', outcomes: [
        { weight: 100, text: '藤条勒紧小臂，血被挤得发麻，护身的感觉却实在。', effects: [
          { op: 'add_stat', stat: 'armor', value: 1 }, { op: 'lose_hp', value: 10 }
        ] }
      ] },
      { id: 'leave', label: '绕开藤椅', summary: '无变化', outcomes: [
        { weight: 100, text: '你绕开藤椅，椅面慢慢弹回原样。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_03',
    category: 'recovery',
    title: '心包旁的石臼',
    description: '石臼里泡着几截发青的根须，水面上浮着细小气泡，像在数拍子。臼沿刻着：嚼根，别喝汤。',
    visualKey: 'herb',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'chew', label: '嚼根须', summary: '每秒回灵+0.25，移速-5', outcomes: [
        { weight: 100, text: '根须又韧又涩。你嚼了很久，津液慢慢变多，走路却有些拖。', effects: [
          { op: 'add_stat', stat: 'regen', value: 0.25 }, { op: 'add_stat', stat: 'speed', value: -5 }
        ] }
      ] },
      { id: 'mash', label: '捣碎敷手', summary: '恢复15气血，扣8灵力（最低保留0点）', outcomes: [
        { weight: 100, text: '药泥敷在虎口上，凉得刺骨。伤口收了口，灵力也跟着散了些。', effects: [
          { op: 'restore_hp', value: 15 }, { op: 'lose_mp', value: 8 }
        ] }
      ] },
      { id: 'leave', label: '盖上石臼', summary: '无变化', outcomes: [
        { weight: 100, text: '你盖上石臼，青色的水光被压在下面。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_04',
    category: 'combat',
    title: '心瓣上的断弦',
    description: '一截断弦卡在心瓣形的石缝里，弦身发乌，拨一下会发出很轻的嗡声。旁边木牌写着：换弦的人自己收好。',
    visualKey: 'record',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'restring', label: '换上弦', summary: '当前攻速×1.07（乘算），扣12灵力（最低保留0点）', outcomes: [
        { weight: 100, text: '弦上新的时候发出很轻的一声。你拉了两下，手腕比先前轻快。', effects: [
          { op: 'add_stat', stat: 'attackSpeedPct', value: 0.07 }, { op: 'lose_mp', value: 12 }
        ] }
      ] },
      { id: 'pocket', label: '收进怀里', summary: '技能倍率+11个百分点，移速-6', outcomes: [
        { weight: 100, text: '弦绕成一团塞进衣襟。走起路来总硌着肋骨，施术时却顺了不少。', effects: [
          { op: 'add_stat', stat: 'skillPower', value: 0.11 }, { op: 'add_stat', stat: 'speed', value: -6 }
        ] }
      ] },
      { id: 'leave', label: '留给下一个人', summary: '无变化', outcomes: [
        { weight: 100, text: '你没有解那截弦，木牌在风里翻了个面。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_05',
    category: 'combat',
    title: '脉搏里的旧钉',
    description: '石壁随着脉动一鼓一缩，缝里嵌着半截旧钉，钉帽朝外，像一颗不肯退的牙。',
    visualKey: 'record',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'pull', label: '拔出旧钉', summary: '伤害+3，扣10气血（最低保留1点）', outcomes: [
        { weight: 100, text: '旧钉出来时带出一线血珠。你的掌心被磨开，握上去却意外顺手。', effects: [
          { op: 'add_stat', stat: 'damage', value: 3 }, { op: 'lose_hp', value: 10 }
        ] }
      ] },
      { id: 'knock', label: '按回原处', summary: '防御+1，伤害-2，移速-4', outcomes: [
        { weight: 100, text: '你用石头把旧钉敲回去，震得整条手臂发麻。护身稳了，出手也钝了。', effects: [
          { op: 'add_stat', stat: 'armor', value: 1 }, { op: 'add_stat', stat: 'damage', value: -2 }, { op: 'add_stat', stat: 'speed', value: -4 }
        ] }
      ] },
      { id: 'leave', label: '不碰旧钉', summary: '无变化', outcomes: [
        { weight: 100, text: '你从钉旁走过去，石壁还在一下一下地鼓。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_06',
    category: 'combat',
    title: '心门外的小铃',
    description: '心门外挂着一只小铜铃，铃身有一道细裂纹，铃舌却完好。风过时只响半声，像被谁按住了脉。',
    visualKey: 'bell',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'ring', label: '摇铃', summary: '技能倍率+11个百分点，扣10气血（最低保留1点）', outcomes: [
        { weight: 100, text: '铃声只响了半截，你的耳膜却跟着震了一下。术法的路子忽然清楚。', effects: [
          { op: 'add_stat', stat: 'skillPower', value: 0.11 }, { op: 'lose_hp', value: 10 }
        ] }
      ] },
      { id: 'tongue', label: '摘下铃舌', summary: '获得香烟×1（上限9），扣8灵力（最低保留0点）', outcomes: [
        { weight: 100, text: '铃舌比看上去沉。你把它收进袖袋，铜铃彻底哑了。', effects: [
          { op: 'give_item', item: 'smoke', value: 1 }, { op: 'lose_mp', value: 8 }
        ] }
      ] },
      { id: 'leave', label: '让它继续哑着', summary: '无变化', outcomes: [
        { weight: 100, text: '你没有碰那只铃，风又吹了一下，还是半声。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_07',
    category: 'exploration',
    title: '心脉壁的近道',
    description: '两段心脉壁之间裂出一条窄缝，缝里透出温热的风。边缘有新鲜刮痕，像是有人刚挤过去。',
    visualKey: 'gate',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'squeeze', label: '钻过去', summary: '移速+10，扣8气血（最低保留1点）', outcomes: [
        { weight: 100, text: '脉壁刮过肩膀，衣服被勾出几道线头。钻出来时，前面的路确实短了。', effects: [
          { op: 'add_stat', stat: 'speed', value: 10 }, { op: 'lose_hp', value: 8 }
        ] }
      ] },
      { id: 'widen', label: '掰开脉壁', summary: '吸收范围+20，扣8灵力（最低保留0点）', outcomes: [
        { weight: 100, text: '你掰开几根主脉，缝隙塌下去，露出后面散落的灵蕴。', effects: [
          { op: 'add_stat', stat: 'magnet', value: 20 }, { op: 'lose_mp', value: 8 }
        ] }
      ] },
      { id: 'leave', label: '绕远路', summary: '无变化', outcomes: [
        { weight: 100, text: '你退回去走大路，窄缝在身后合拢了一点。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_08',
    category: 'exploration',
    title: '心桥岔路',
    description: '心桥在头顶分成两股，一股写着“近”，一股写着“多”。桥下传来缓慢的搏动声。',
    visualKey: 'record',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'follow', label: '按牌走', summary: '吸收范围+21，移速-6', outcomes: [
        { weight: 100, text: '你按着“多”的方向走，路远，灵蕴却一串接一串地撞进怀里。', effects: [
          { op: 'add_stat', stat: 'magnet', value: 21 }, { op: 'add_stat', stat: 'speed', value: -6 }
        ] }
      ] },
      { id: 'reverse', label: '反着走', summary: '移速+9，吸收范围-15', outcomes: [
        { weight: 100, text: '你偏走“近”的那条，脚下生风，路边的光点却一个个落在身后。', effects: [
          { op: 'add_stat', stat: 'speed', value: 9 }, { op: 'add_stat', stat: 'magnet', value: -15 }
        ] }
      ] },
      { id: 'leave', label: '不走心桥', summary: '无变化', outcomes: [
        { weight: 100, text: '你把两块牌子摘下来靠在桥头，选了另一条路。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_09',
    category: 'chance',
    title: '心跳的骰子',
    description: '心瓣缝里卡着一枚小骰，点数被磨平。旁边压着纸条：心跳一下，掷一次。',
    visualKey: 'shrine',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'roll', label: '掷一次', summary: '55%：伤害+4；45%：扣12气血（最低保留1点）', outcomes: [
        { weight: 55, text: '小骰在石面上转了两圈，停在一个深坑上。你捏了捏拳头，手感沉了。', effects: [
          { op: 'add_stat', stat: 'damage', value: 4 }
        ] },
        { weight: 45, text: '小骰滚进瓣缝里。你去捡，手背被什么划开一道口子。', effects: [
          { op: 'lose_hp', value: 12 }
        ] }
      ] },
      { id: 'pocket', label: '收进袋里', summary: '60%：获得槟榔×1（上限9）；40%：扣10灵力（最低保留0点）', outcomes: [
        { weight: 60, text: '你掰开瓣缝，里面卡着一小包槟榔，纸都潮了。', effects: [
          { op: 'give_item', item: 'betel', value: 1 }
        ] },
        { weight: 40, text: '小骰是空的。你捏碎它时，一股涩气冲上来，灵力散了一截。', effects: [
          { op: 'lose_mp', value: 10 }
        ] }
      ] },
      { id: 'leave', label: '不掷', summary: '无变化', outcomes: [
        { weight: 100, text: '你把小骰留在瓣缝里，纸条被风掀起来一角。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_10',
    category: 'chance',
    title: '心包边的水洼',
    description: '心包边缘积着一汪水，颜色发浅，水面随着脉动一涨一落。凑近能闻到一点苦味。',
    visualKey: 'spring',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'drink', label: '喝一口', summary: '65%：恢复20气血；35%：扣10灵力（最低保留0点）', outcomes: [
        { weight: 65, text: '苦味从舌根一直压到胸口。你打了个嗝，心跳慢了一拍。', effects: [
          { op: 'restore_hp', value: 20 }
        ] },
        { weight: 35, text: '水在喉咙里打个转就变味了。你干呕了两声，灵力散了一截。', effects: [
          { op: 'lose_mp', value: 10 }
        ] }
      ] },
      { id: 'wash', label: '洗手', summary: '50%：防御+1；50%：扣8气血（最低保留1点）', outcomes: [
        { weight: 50, text: '水痕干了以后，手上留着一层薄薄的涩，像戴了层旧皮。', effects: [
          { op: 'add_stat', stat: 'armor', value: 1 }
        ] },
        { weight: 50, text: '指缝里突然刺疼。你抽回手，皮肤已经被泡得发红。', effects: [
          { op: 'lose_hp', value: 8 }
        ] }
      ] },
      { id: 'leave', label: '绕开水洼', summary: '无变化', outcomes: [
        { weight: 100, text: '你没碰那汪水，苦味在身后淡下去。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_11',
    category: 'chance',
    title: '心瓣缝里的药瓶',
    description: '心瓣缝里卡着一只小瓷瓶，瓶口塞着布。缝壁上有倒刺，手伸进去会被刮。',
    visualKey: 'herb',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'reach', label: '伸手去够', summary: '46%：获得槟榔×1（上限9）、恢复10气血；54%：扣12气血（最低保留1点）', outcomes: [
        { weight: 46, text: '指尖勾到瓶口，带出一小包槟榔。手臂被倒刺划了几道，不深。', effects: [
          { op: 'give_item', item: 'betel', value: 1 }, { op: 'restore_hp', value: 10 }
        ] },
        { weight: 54, text: '倒刺扎进小臂。你抽回手，瓶子还在里面，血已经渗到袖口。', effects: [
          { op: 'lose_hp', value: 12 }
        ] }
      ] },
      { id: 'shake', label: '摇一摇', summary: '70%：恢复15灵力；30%：扣10灵力（最低保留0点）', outcomes: [
        { weight: 70, text: '瓶里响了两声，滚出一粒丸药。你捻碎闻了闻，灵台清了一线。', effects: [
          { op: 'restore_mp', value: 15 }
        ] },
        { weight: 30, text: '瓶子碎了。碎瓷扎进指腹，你捏着手站了很久。', effects: [
          { op: 'lose_mp', value: 10 }
        ] }
      ] },
      { id: 'leave', label: '不去够', summary: '无变化', outcomes: [
        { weight: 100, text: '你看了看缝壁上的倒刺，收回手走了。', effects: [] }
      ] }
    ]
  },
  {
    id: 'heart_event_12',
    category: 'chance',
    title: '心镜里的节律',
    description: '铜镜映出一段心脉的节律，光点一明一暗。你抬手，镜里的光也跟着慢了一拍。',
    visualKey: 'mirror',
    weight: 1,
    oncePerRun: true,
    choices: [
      { id: 'look', label: '照一下', summary: '55%：技能倍率+10个百分点；45%：扣18气血（最低保留1点）', outcomes: [
        { weight: 55, text: '镜里的光点亮了一瞬。你再看自己的手，指节上多了层薄光。', effects: [
          { op: 'add_stat', stat: 'skillPower', value: 0.1 }
        ] },
        { weight: 45, text: '镜面一暗，你被什么从里往外拽了一下。鼻血流到下巴。', effects: [
          { op: 'lose_hp', value: 18 }
        ] }
      ] },
      { id: 'cover', label: '盖住镜子', summary: '50%：恢复20灵力；50%：移速-8', outcomes: [
        { weight: 50, text: '你把布盖上去。黑暗里，灵力慢慢回到身上。', effects: [
          { op: 'restore_mp', value: 20 }
        ] },
        { weight: 50, text: '布被镜面吸住。你扯开时，脚底像生了根，走起来发滞。', effects: [
          { op: 'add_stat', stat: 'speed', value: -8 }
        ] }
      ] },
      { id: 'leave', label: '不照', summary: '无变化', outcomes: [
        { weight: 100, text: '你没有走近铜镜，镜里的光慢慢暗下去。', effects: [] }
      ] }
    ]
  }
];
