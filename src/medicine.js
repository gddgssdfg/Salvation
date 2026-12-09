export const MEDICINES=[
 {id:'safe',name:'原研药 · 稳妥',glyph:'稳',desc:'保留已获得的强化，不追加奖励，也没有副作用。'},
 {id:'balanced',name:'国产药 · 均衡',glyph:'衡',desc:'额外选择1次强化；扣除15%气血上限的气血，最低保留1点。'},
 {id:'risky',name:'印度药 · 豪赌',glyph:'险',desc:'存活后额外选择2次强化。10%致命，30%扣除35%气血上限（最低1点），60%无副作用。致命结果可消耗复活次数。'}
];
export function medicineOutcome(id,roll){
 if(id==='safe')return {bonus:0,loss:0,lethal:false};
 if(id==='balanced')return {bonus:1,loss:.15,lethal:false};
 if(id==='risky')return {bonus:2,loss:roll<.1?0:roll<.4?.35:0,lethal:roll<.1};
 return null;
}
