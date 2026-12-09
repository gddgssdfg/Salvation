// Additional encounters for the kidney chapter.
// Uses only the protocol/effects supported by src/encounters.js and core.chooseEncounter.
export const KIDNEY_EXTRA_EVENTS = [
  {
    id: 'kidney_extra_01',
    category: 'recovery',
    title: '肾门浅水里的灯影',
    description: '两侧病房灯倒映在肾门浅水里，灯牌只露出半截铜边；水面一荡，灯影就碎成几段。',
    visualKey: 'spring',
    weight: 1,
    oncePerRun: true,
    choices: [
      {
        id: 'wade', label: '涉水取灯牌', summary: '恢复18灵力，扣7气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '水没过脚踝，铜边割开掌心。灯影在指缝里重新拼好，灵台亮了一线。', effects: [{ op: 'restore_mp', value: 18 }, { op: 'lose_hp', value: 7 }] }]
      },
      {
        id: 'follow', label: '沿灯影走', summary: '移速+8，扣9灵力（最多扣至0）',
        outcomes: [{ weight: 100, text: '你踩着两排灯影之间的暗线走，水下的路比岸上更直。', effects: [{ op: 'add_stat', stat: 'speed', value: 8 }, { op: 'lose_mp', value: 9 }] }]
      },
      {
        id: 'pry', label: '撬下铜边', summary: '防御+1，扣9气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '铜边弯成一小片护腕。水里的灯还在晃，你的手臂沉了一点。', effects: [{ op: 'add_stat', stat: 'armor', value: 1 }, { op: 'lose_hp', value: 9 }] }]
      },
      { id: 'leave', label: '沿水线离开', summary: '无变化', outcomes: [{ weight: 100, text: '你没有碰那半截灯牌，灯影在身后慢慢合拢。', effects: [] }] }
    ]
  },
  {
    id: 'kidney_extra_02',
    category: 'recovery',
    title: '旧称量台上的值班签名',
    description: '一张贴在旧称量台上的值班签名，被水泡掉了半个字；台面还留着一圈没擦干的药渍。',
    visualKey: 'record',
    weight: 1,
    oncePerRun: true,
    choices: [
      {
        id: 'read', label: '按签名抓药', summary: '恢复16气血，扣8灵力（最多扣至0）',
        outcomes: [{ weight: 100, text: '剩下的半个字指向最下层抽屉。药粉苦得发涩，伤口却收了口。', effects: [{ op: 'restore_hp', value: 16 }, { op: 'lose_mp', value: 8 }] }]
      },
      {
        id: 'peel', label: '揭下签名', summary: '伤害+2，扣6气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '纸背粘着一层薄铜屑。你把它按进掌心，握拳时多了点硬意。', effects: [{ op: 'add_stat', stat: 'damage', value: 2 }, { op: 'lose_hp', value: 6 }] }]
      },
      {
        id: 'calibrate', label: '按台面刻度校准', summary: '需至少10灵力，消耗10灵力；防御+1',
        costMp: 10,
        outcomes: [{ weight: 100, text: '你把灵力顺着刻线压进台面，铜盘慢慢归零。护身的界线清楚了一格。', effects: [{ op: 'add_stat', stat: 'armor', value: 1 }, { op: 'lose_mp', value: 10 }] }]
      },
      { id: 'leave', label: '不碰水泡的纸', summary: '无变化', outcomes: [{ weight: 100, text: '签名在潮气里又淡了一点。你转身走向下一段肾门。', effects: [] }] }
    ]
  },
  {
    id: 'kidney_extra_03',
    category: 'recovery',
    title: '配液架下的空瓶',
    description: '配液架下层卡着几只空瓶，瓶身贴着被水泡白的标签；瓶口还留着一点冷气。',
    visualKey: 'herb',
    weight: 1,
    oncePerRun: true,
    choices: [
      {
        id: 'sniff', label: '闻瓶口', summary: '恢复15灵力，扣8气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '冷气冲上鼻腔，眼前白了一瞬。灵台清醒，胃里却翻了一下。', effects: [{ op: 'restore_mp', value: 15 }, { op: 'lose_hp', value: 8 }] }]
      },
      {
        id: 'pocket', label: '收进药袋', summary: '需至少7灵力，消耗7灵力；获得槟榔×1（上限9）',
        costMp: 7,
        outcomes: [{ weight: 100, text: '瓶底还压着一小包槟榔。你把它塞进药袋，空瓶滚回架脚。', effects: [{ op: 'give_item', item: 'betel', value: 1 }, { op: 'lose_mp', value: 7 }] }]
      },
      {
        id: 'cap', label: '拧下瓶盖', summary: '防御+1，扣10气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '瓶盖边缘磨得发亮。你把它垫在护腕内侧，冷硬的触感一直留到腕骨。', effects: [{ op: 'add_stat', stat: 'armor', value: 1 }, { op: 'lose_hp', value: 10 }] }]
      },
      { id: 'leave', label: '把空瓶推回架下', summary: '无变化', outcomes: [{ weight: 100, text: '空瓶碰着铁架，响了一声。你没有带走任何东西。', effects: [] }] }
    ]
  },
  {
    id: 'kidney_extra_04',
    category: 'chance',
    title: '水位尺上的旧浮标',
    description: '肾门水位尺旁漂着一枚旧浮标，铜壳上刻着两行相互矛盾的水位记号；水声忽远忽近。',
    visualKey: 'shrine',
    weight: 1,
    oncePerRun: true,
    choices: [
      {
        id: 'dive', label: '按浮标下水', summary: '55%：恢复22气血；45%：扣14气血（最多扣至1）',
        outcomes: [
          { weight: 55, text: '浮标沉下去的刻度正好没过腰。你顺着它摸到一处暖流，胸口的疼缓了下来。', effects: [{ op: 'restore_hp', value: 22 }] },
          { weight: 45, text: '水下的记号是反的。你被暗流按在尺脚，咳出一口带铁味的寒气。', effects: [{ op: 'lose_hp', value: 14 }] }
        ]
      },
      {
        id: 'scrape', label: '刮铜壳', summary: '65%：伤害+3；35%：扣12灵力（最多扣至0）',
        outcomes: [
          { weight: 65, text: '铜壳里裹着一小片硬芯。你把它嵌进武器握柄，出手时多了点分量。', effects: [{ op: 'add_stat', stat: 'damage', value: 3 }] },
          { weight: 35, text: '铜壳裂开，里面的冷气扑在脸上。灵台空了一截，兵器还是原样。', effects: [{ op: 'lose_mp', value: 12 }] }
        ]
      },
      {
        id: 'wait', label: '守在岸上等退潮', summary: '恢复12灵力，扣5气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '你靠着水位尺坐下。潮水退了一线，灵台慢慢回稳，腿却坐得发麻。', effects: [{ op: 'restore_mp', value: 12 }, { op: 'lose_hp', value: 5 }] }]
      },
      { id: 'leave', label: '不碰浮标', summary: '无变化', outcomes: [{ weight: 100, text: '浮标在水面上转了个圈。你没有下水。', effects: [] }] }
    ]
  },
  {
    id: 'kidney_extra_05',
    category: 'chance',
    title: '值班表背面的墨迹',
    description: '值班表背面洇开一团蓝黑墨迹，隐约能看出一个名字和一枚指印；纸角被水泡得发软。',
    visualKey: 'record',
    weight: 1,
    oncePerRun: true,
    choices: [
      {
        id: 'trace', label: '顺着名字找', summary: '50%：防御+1；50%：扣12气血（最多扣至1）',
        outcomes: [
          { weight: 50, text: '名字指向一排空柜。最里面那格留着一块硬皮，正好补在护腕上。', effects: [{ op: 'add_stat', stat: 'armor', value: 1 }] },
          { weight: 50, text: '柜门后是一道断口。你抽手不及，小臂被划开一条长口。', effects: [{ op: 'lose_hp', value: 12 }] }
        ]
      },
      {
        id: 'scratch', label: '刮开墨迹', summary: '70%：吸收范围+18；30%：扣10灵力（最多扣至0）',
        outcomes: [
          { weight: 70, text: '墨迹下面压着几粒发亮的灵砂。你捻开它们，周围的灵蕴忽然近了一层。', effects: [{ op: 'add_stat', stat: 'magnet', value: 18 }] },
          { weight: 30, text: '纸面被刮破，墨味冲上来。灵台散了一线，什么也没留下。', effects: [{ op: 'lose_mp', value: 10 }] }
        ]
      },
      {
        id: 'fold', label: '折好带走', summary: '移速+6，扣6灵力（最多扣至0）',
        outcomes: [{ weight: 100, text: '你把值班表折成窄条塞进衣襟。纸角硌着肋骨，走路时却像有人在后面推。', effects: [{ op: 'add_stat', stat: 'speed', value: 6 }, { op: 'lose_mp', value: 6 }] }]
      },
      { id: 'leave', label: '把纸留在原处', summary: '无变化', outcomes: [{ weight: 100, text: '潮气把纸角重新压平。你没有翻那团墨迹。', effects: [] }] }
    ]
  },
  {
    id: 'kidney_extra_06',
    category: 'exploration',
    title: '浅滩尽头的候诊窗',
    description: '一扇候诊窗斜立在浅滩尽头。日头把窗台晒得温热，褪色的排队线在水面下时隐时现。',
    visualKey: 'gate',
    weight: 1,
    oncePerRun: true,
    choices: [
      {
        id: 'hold', label: '伏在窗台歇息', summary: '恢复20气血，扣9灵力（最多扣至0）',
        outcomes: [{ weight: 100, text: '窗台托住你的胳膊，暖意顺着肋骨散开。你缓了一会儿，才重新听见水声。', effects: [{ op: 'restore_hp', value: 20 }, { op: 'lose_mp', value: 9 }] }]
      },
      {
        id: 'glass', label: '取下玻璃片', summary: '技能倍率+8个百分点，扣9气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '玻璃片薄得能透光。你把它嵌进袖口，抬手时术法的纹路清楚了一格。', effects: [{ op: 'add_stat', stat: 'skillPower', value: 0.08 }, { op: 'lose_hp', value: 9 }] }]
      },
      {
        id: 'walk', label: '沿排队线走', summary: '移速+7，扣7气血（最多扣至1）',
        outcomes: [{ weight: 100, text: '你踩着水下的白线往前走，每一步都落在同一道水线上。', effects: [{ op: 'add_stat', stat: 'speed', value: 7 }, { op: 'lose_hp', value: 7 }] }]
      },
      { id: 'leave', label: '绕过候诊窗', summary: '无变化', outcomes: [{ weight: 100, text: '水纹划过空窗框。你没有碰它。', effects: [] }] }
    ]
  }
];
