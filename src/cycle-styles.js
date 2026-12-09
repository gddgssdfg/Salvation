export const CYCLE_STYLES = [
  {id:'flow',name:'踏息',description:'近敌时闪避回复最多 9 灵力，每秒自然回灵减少 1。'},
  {id:'ward',name:'守脉',description:'秘境驻守缩短 4 秒，首个完成的秘境额外强化一次。开局少一次重抽。'},
  {id:'plain',name:'平修',description:'沿用当前武器和医院成长。'}
];
export function cycleStyle(id) {
  return CYCLE_STYLES.find(style=>style.id===id) ?? CYCLE_STYLES[2];
}
