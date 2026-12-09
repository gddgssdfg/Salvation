export const OVERCOMES = { wood:'earth', earth:'water', water:'fire', fire:'metal', metal:'wood' };
export const GENERATES = { wood:'fire', fire:'earth', earth:'metal', metal:'water', water:'wood' };
export const RESONANCES = [
  { pair:['wood','fire'], name:'木火通明', desc:'灼烧伤害提高 50%' },
  { pair:['fire','earth'], name:'火土凝元', desc:'命中获得的护盾提高' },
  { pair:['earth','metal'], name:'土金铸刃', desc:'金行暴击伤害提高' },
  { pair:['metal','water'], name:'金水相涵', desc:'命中额外恢复灵力' },
  { pair:['water','wood'], name:'水木长生', desc:'木行命中恢复的气血提高' }
];
export const ELEMENT_EFFECTS = {
  earth:'命中积累少量护盾，推开敌人', metal:'命中有 15% 概率暴击', wood:'命中汲取少量气血', fire:'命中附加持续灼烧', water:'命中降低敌人移动速度'
};
export function resonanceFor(elements) { return RESONANCES.filter(r=>r.pair.every(id=>elements.includes(id))); }
export function affinityMultiplier(attack, defense) { return OVERCOMES[attack]===defense?1.25:OVERCOMES[defense]===attack?.85:1; }
export function elementalMultiplier(elements,defense,stats={}) {
  if(!elements.length)return 1;
  const affinity=elements.reduce((v,e)=>v+affinityMultiplier(e,defense),0)/elements.length;
  const growth=elements.reduce((v,e)=>v+(stats[e]||0),0)*.02/elements.length;
  return affinity*(1+.1*elements.length+growth);
}
