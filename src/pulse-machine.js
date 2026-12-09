const drums = [
  { name:'淬锋', benefit:'武器伤害', stat:'damage', small:5, large:18 },
  { name:'行气', benefit:'每秒回灵', stat:'regen', small:.7, large:2.5 },
  { name:'聚神', benefit:'技能倍率', stat:'skillPower', small:.12, large:.4 }
];
export function createPulseMachine(rng) {
  const drum = drums[Math.floor(rng()*drums.length)];
  const cost = {op:'lose_mp',value:20};
  const reward = value => ({op:'add_stat',stat:drum.stat,value});
  return {id:'pulse_machine',benefit:drum.benefit,title:'肺门脉轮 · '+drum.name,description:'三枚签轮只转一次。花20灵力搏本局强化，或领走一份槟榔。选定后封盘。',choices:[
    {id:'spin',costMp:20,label:'拨动三轮',summary:'两签相合得小奖，三签相合得大奖。',outcomes:[
      {weight:40,text:'竹 · 铜 · 玉　散签，未得强化。',effects:[cost]},
      {weight:45,text:'铜 · 铜 · 竹　双合，本局小成。',effects:[cost,reward(drum.small)]},
      {weight:15,text:'玉 · 玉 · 玉　三合，本局大成。',effects:[cost,reward(drum.large)]}]},
    {id:'safe',label:'收下保底',summary:'领取一份槟榔，保留灵力。',outcomes:[{weight:100,text:'你收起药包，让签轮归静。',effects:[{op:'give_item',item:'betel',value:1}]}]}]};
}
