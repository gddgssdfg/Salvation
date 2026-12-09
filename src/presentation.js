import { ELEMENTS, elementsFor } from './core.js';

export function orbitHint(game) {
  const main=game.weapon.pattern==='orbit'?game.mainAttackRange():0;
  const off=game.offhand?.pattern==='orbit'?game.offhandStats.range:0;
  if(!main&&!off)return '';
  const target=game.nearest(Math.max(main,off)+90);
  if(!target)return '';
  const distance=Math.hypot(target.x-game.player.x,target.y-game.player.y);
  const useOff=off && (!main || Math.abs(off-distance)<Math.abs(main-distance));
  const delta=distance-(useOff?off:main);
  const track=game.offhand?(useOff?'副手刃圈':'主手刃圈'):'刃圈';
  if(Math.abs(delta)<target.radius+15)return '最近敌人已在'+track+'上';
  return delta<0?'最近敌人在'+track+'内侧':'最近敌人在'+track+'外侧';
}

export function storyFor(kind, result = {}, chapter = result?.chapter, cycle = 1) {
  if(kind==='departure' && chapter==='lung' && cycle>1) return [
    {scene:'bed',title:'第 '+cycle+' 轮 · 又是这间病房。',text:'他伸手摸到床沿那道熟悉的划痕。这一回，他一口气就坐了起来。'},
    {scene:'room',title:'门后还是那条路。',text:'肺叶深处传来风声。他系紧病号服，推开了门。'}
  ];
  if(chapter==='kidney'&&kind==='departure')return [{scene:'bed',title:'水声从床底传来。',text:'两扇门之间只剩一道浅滩。涨潮时向旁边让开，退潮时留心脚下：最外圈先亮，下一圈才向里收。'}];
  if(chapter==='kidney'&&result?.win)return [
    {scene:'room',title:'谁能挡我。',text:'水退得一滴不剩。他站在河床上大喊：“哈哈哈，我已进入陆地神仙境，谁能挡我！”'},
    {scene:'doctor',title:'值班室，凌晨四点。',text:'监控里，他还站在病床上，两手抓着输液架。几个医生盯着屏幕。其中一个把声音调低：“没救了。”'}
  ];
  if(chapter==='spleen'&&kind==='departure')return [{scene:'bed',title:'粥还温着。',text:'床头的搪瓷碗轻轻一颤。再睁眼时，脚下已是磨盘。听见石杵落下，等地上留下印记，再挪一步。'}];
  if(chapter==='spleen'&&result?.win)return [{scene:'doctor',title:'今天想吃点东西。',text:'石杵终于停下。护士推门进来时，他把凉粥喝完了，碗底留下一圈淡黄的米痕。'}];
  if(chapter==='heart'&&kind==='departure')return [{scene:'room',title:'循着心跳向前。',text:'一声心跳从脚底传来。又一声从对岸传来。他以为隔着一堵墙，走近才发现，两间心室正用不同的节拍收紧。'}];
  if(chapter==='heart'&&result?.win)return [{scene:'doctor',title:'这回有节拍了。',text:'床头的监护仪响了几声。医生拿着听诊器等了片刻，把病历上那句「心律不齐」圈起来，旁边写了两个字：再看。'}];
  if(chapter==='liver'&&kind==='departure')return [{scene:'room',title:'向青色的深处走。',text:'他攥起病床上的输液管。那根管子从指缝滑走，落地生根，变成一道缠住山口的青藤。再往前就是肝叶，藤后有东西等他靠近。'}];
  if(chapter==='liver'&&result?.win&&!result?.abandoned)return [{scene:'room',title:'青魇已散。',text:'这条路暂时安静下来。你记下穿过肝叶的路线，回到医院休整。'},{scene:'doctor',title:'新的病历。',text:'医生翻到下一页，把这次归途记录下来。'}];
  if (kind === 'departure') return [
    { scene: 'bed', title: '再躺一会儿？', text: '床头那包烟还在。他伸出手，深吸了一口。' },
    { scene: 'room', title: '不活了。', text: '玻璃吸烟室里，现实的灯光渐渐熄灭。门外，是一片陌生的肺腑山河。' }
  ];
  if (result.abandoned) return [{ scene: 'bed', title: '先回去歇歇。', text: '本次主动离境，不获得生机。已拥有的成长仍然保留。' }];
  if (result.win) return [
    { scene: 'room', title: '肺魇已散。', text: '迷障裂开一线，呼吸终于不再沉重。这只是归途的第一境。' },
    { scene: 'doctor', title: '先别急着出院。', text: '医生翻开病历：“这一回，倒是有点起色。”' }
  ];
  return [
    { scene: 'rescue', title: '担架！这边！', text: result.defeatCause ? '病历记下了这一次离境的原因：'+result.defeatCause+'。走廊尽头，监护仪又响起来。' : '病祟淹没了最后一线视野。轮子碾过走廊，战场的喧嚣变成监护仪的节拍。' },
    { scene: 'doctor', title: '你看看你。', text: '医生掏出病历表。那些未能走完的路，都记在了这一页上。' }
  ];
}

export function resultMelody(stats, win) {
  const values = elementsFor(stats);
  const ranked = ELEMENTS.map((e, index) => ({ index, value: values[e.id] }))
    .sort((a, b) => b.value - a.value || a.index - b.index);
  const root = ranked[0].index;
  return win ? [root, ranked[1].index, ranked[2].index, ranked[1].index, root]
    : [ranked[2].index, ranked[1].index, root, root];
}

export function resourceRatio(value, maximum) {
  return Number.isFinite(value) && Number.isFinite(maximum) && maximum > 0
    ? Math.max(0, Math.min(1, value / maximum)) : 0;
}

export function drawTaiji(canvas, player) {
  const c = canvas.getContext('2d'), size = canvas.width, r = size * .43;
  c.clearRect(0, 0, size, size); c.save(); c.translate(size / 2, size / 2);
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.clip();
  const half = (color, reverse) => {
    c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, reverse);
    c.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, reverse);
    c.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2, !reverse);
    c.fillStyle = color; c.fill();
  };
  half('#382d2e', false); half('#20383f', true);
  const fill = (color, ratio, reverse) => {
    c.save(); c.beginPath(); c.rect(-r, r - 2 * r * ratio, 2 * r, 2 * r * ratio); c.clip();
    half(color, reverse); c.restore();
  };
  fill('#d7aa83', resourceRatio(player.hp, player.maxHp), false);
  fill('#76b9c5', resourceRatio(player.mp, player.maxMp), true);
  for (const [y, color] of [[-r / 2, '#76b9c5'], [r / 2, '#d7aa83']]) {
    c.beginPath(); c.arc(0, y, r * .12, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  }
  c.restore(); c.beginPath(); c.arc(size / 2, size / 2, r + 2, 0, Math.PI * 2);
  c.strokeStyle = '#b7b48d'; c.lineWidth = 2; c.stroke();
  canvas.setAttribute('aria-label', `两仪状态：气血 ${Math.min(player.maxHp,Math.ceil(player.hp))} / ${player.maxHp}，灵力 ${Math.floor(player.mp)} / ${player.maxMp}`);
}
