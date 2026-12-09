export const WEAPONS = [
  { id:'sword', name:'游龙飞剑', glyph:'剑', desc:'飞剑沿剑轨环绕，让敌人停在剑圈上', damage:32, range:76, maxRange:150, count:2, interval:.8, speed:2.5, pattern:'orbit', color:'#d6dfc4',
    skills:[
      {name:'回风剑阵',kind:'circle',cost:20,cd:9,power:65,radius:185,desc:'剑气环绕，斩击近身病祟'},
      {name:'剑落星河',kind:'rain',cost:25,cd:12,power:90,radius:120,desc:'在最近目标周围落下剑雨'},
      {name:'御剑疾行',kind:'rush',cost:15,cd:8,power:55,radius:110,desc:'沿移动方向闪进并斩击'},
      {name:'万剑归宗',kind:'storm',cost:50,cd:32,power:150,radius:280,desc:'三重剑潮清扫周身'} ] },
  { id:'blade',name:'断岳长刀',glyph:'刀',desc:'正面重斩 · 扇形破敌',damage:48,range:128,maxRange:220,count:1,interval:1.05,speed:2.5,pattern:'cone',color:'#e4bd85',
    skills:[
      {name:'裂地斩',kind:'cone',cost:18,cd:8,power:110,radius:200,desc:'向最近敌人挥出重斩'},
      {name:'血战八方',kind:'drain',cost:25,cd:14,power:80,radius:160,desc:'旋斩周围敌人，命中恢复气血'},
      {name:'金身铁衣',kind:'shield',cost:20,cd:17,power:40,radius:0,desc:'获得 40 点护盾，持续 6 秒'},
      {name:'断岳开山',kind:'line',cost:48,cd:30,power:280,radius:380,desc:'重型刀气贯穿前方一线'} ] },
  { id:'spear',name:'穿云长枪',glyph:'枪',desc:'直线贯穿 · 中距压制',damage:40,range:190,maxRange:300,count:1,interval:.8,speed:2.5,pattern:'line',color:'#d0d0b0',
    skills:[
      {name:'穿云刺',kind:'line',cost:18,cd:8,power:100,radius:310,desc:'贯穿前方敌群'},
      {name:'回马枪',kind:'circle',cost:22,cd:11,power:85,radius:170,desc:'横扫近身敌人'},
      {name:'破阵步',kind:'rush',cost:16,cd:8,power:70,radius:120,desc:'突进后挑开病祟'},
      {name:'龙贯长虹',kind:'line',cost:50,cd:32,power:300,radius:520,desc:'长虹枪势穿透整条阵线'} ] },
  { id:'bow',name:'惊鸿弓',glyph:'弓',desc:'自动索敌 · 远程箭矢',damage:34,range:490,maxRange:800,count:1,interval:.72,speed:2.5,pattern:'projectile',color:'#bece98',
    skills:[
      {name:'连珠箭',kind:'volley',cost:18,cd:7,power:55,radius:650,count:5,desc:'向前射出五道箭矢'},
      {name:'流星落雨',kind:'rain',cost:26,cd:13,power:110,radius:160,desc:'箭雨覆盖最近敌群'},
      {name:'踏风步',kind:'haste',cost:15,cd:18,power:0,radius:0,desc:'移速和攻速提升 35%，持续 5 秒'},
      {name:'天狼逐月',kind:'volley',visualKind:'needle',cost:48,cd:30,power:130,radius:800,count:9,desc:'九道针形穿透箭齐发'} ] },
  { id:'whisk',name:'太虚拂尘',glyph:'拂',desc:'广域拂扫 · 减速控场',damage:25,range:200,maxRange:300,count:1,interval:1.1,speed:2.5,pattern:'sweep',color:'#9bc9c5',
    skills:[
      {name:'拂云散',kind:'circle',cost:20,cd:9,power:70,radius:250,desc:'以灵气驱散周围病祟'},
      {name:'缚灵丝',kind:'bind',cost:22,cd:13,power:45,radius:260,desc:'降低周围敌人速度，持续 4 秒'},
      {name:'清心诀',kind:'heal',cost:25,cd:22,power:30,radius:0,desc:'恢复 30 气血'},
      {name:'太乙归尘',kind:'storm',cost:50,cd:34,power:130,radius:330,desc:'三轮灵潮清扫周围'} ] },
  { id:'dual',name:'照影双刀',glyph:'双',desc:'贴身环刃 · 高频斩击',damage:25,range:48,maxRange:110,count:2,interval:.5,speed:4.4,pattern:'orbit',color:'#c8acd0',
    skills:[
      {name:'回旋斩',kind:'circle',cost:16,cd:6,power:65,radius:140,desc:'近身快速旋斩'},
      {name:'影袭',kind:'rush',cost:18,cd:8,power:90,radius:100,desc:'向前闪进并斩击'},
      {name:'残影护体',kind:'shield',cost:18,cd:15,power:30,radius:0,desc:'获得 30 点护盾，持续 6 秒'},
      {name:'千刃无踪',kind:'storm',cost:45,cd:28,power:120,radius:220,desc:'三轮高速刃潮'} ] }
];
export const weaponById = id => WEAPONS.find(w=>w.id===id) || WEAPONS[0];
export const SKILL_KEYS = ['Q','R','F','X'];
export function pointInAttack(origin, target, angle, range, width, cone = false) {
  const dx=target.x-origin.x,dy=target.y-origin.y,along=dx*Math.cos(angle)+dy*Math.sin(angle),across=Math.abs(-dx*Math.sin(angle)+dy*Math.cos(angle));
  if(cone) return Math.hypot(dx,dy)<=range+target.radius && Math.cos(Math.atan2(dy,dx)-angle)>Math.cos(width);
  return along>=-target.radius && along<=range+target.radius && across<width+target.radius;
}
