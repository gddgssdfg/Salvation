const trades = [
  ["折起的渡票","船已靠岸，船家只认盖过章的票。","替船家撑一程","移速 +8，气血 -6","竹篙触底，你记住了水下的路。",[{"op":"add_stat","stat":"speed","value":8},{"op":"lose_hp","value":6}]],
  ["床旁的量杯","一只刻着水位线的搪瓷杯卡在浅滩里。","喝到刻线","恢复22灵力，气血 -5","杯子放下时，桥上的雾散开了。",[{"op":"restore_mp","value":22},{"op":"lose_hp","value":5}]],
  ["潮口的旧闸","闸轮绷得很紧，轮轴上缠着一圈帆布。","撑住闸轮","防御 +1，灵力 -10","你把浸湿的帆布绕在小臂上。",[{"op":"add_stat","stat":"armor","value":1},{"op":"lose_mp","value":10}]],
  ["夜班热水袋","热水袋搁在空椅上，椅脚随潮水轻轻摇晃。","抱一会儿","恢复24气血，灵力 -8","橡胶有些发硬，热意还留在里面。",[{"op":"restore_hp","value":24},{"op":"lose_mp","value":8}]],
  ["摆渡人的铅坠","铅坠磨成了一枚薄片，系绳打的是病号服上的活结。","装上铅坠","伤害 +2，移速 -4","兵器沉了一点，出手却更稳。",[{"op":"add_stat","stat":"damage","value":2},{"op":"add_stat","stat":"speed","value":-4}]]
];

const visualKeys=['record','spring','gate','herb','relic'];
export const KIDNEY_EVENTS = trades.map(([title,description,label,summary,text,effects],i)=>({
  id:'kidney_event_'+(i+1),category:'trade',title,description,visualKey:visualKeys[i],weight:1,oncePerRun:true,
  choices:[
    {id:'accept',label,summary,outcomes:[{weight:100,text,effects}]},
    {id:'leave',label:'沿岸离开',summary:'无变化',outcomes:[{weight:100,text:'你踩着水线往前走。',effects:[]}]}
  ]
}));
