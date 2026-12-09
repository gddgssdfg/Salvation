// Early waves establish the threat. A second wave arrives once at half progress.
export const TRIAL_WAVES={
  liver:{hint:'孢子与藤区', opening:['runner','cell','runner'],reinforce:['tank','tank']},
  heart:{hint:'疾行病祟从两侧夹击',opening:['runner','cell','runner'],reinforce:['runner','runner','runner'],split:true},
  spleen:{hint:'重甲围阵，疾行病祟随后赶到',opening:['tank','tank','cell'],reinforce:['runner','runner']},
  kidney:{hint:'第一波退去后，重甲随潮而至',opening:['cell','runner','cell','runner'],reinforce:['tank','tank','cell']}
};

export function spawnTrialWave(game,trial,kinds,angle,split=false){
  const positions=[];
  for(const [i,kind] of kinds.entries()){
    const heading=angle+(split?Math.PI*(i%2):0)+(i-(kinds.length-1)/2)*.36;
    const ideal={x:trial.x+Math.cos(heading)*200,y:trial.y+Math.sin(heading)*200};
    let best,score=Infinity;
    for(const tile of game.chapter.FLOOR){
      const delta=Math.hypot(tile.x-ideal.x,tile.y-ideal.y);
      if(delta>=score)continue;
      const range=Math.hypot(tile.x-trial.x,tile.y-trial.y);
      if(range<155||range>255||Math.hypot(tile.x-game.player.x,tile.y-game.player.y)<110)continue;
      if(!game.chapter.canOccupy(tile.x,tile.y,15)||!game.chapter.clearPath(trial,tile,3))continue;
      if(positions.some(p=>Math.hypot(tile.x-p.x,tile.y-p.y)<38))continue;
      best=tile;
      score=delta;
    }
    const enemy=game.spawn(kind,best);
    enemy.trialId=trial.id;
    positions.push(enemy);
  }
}
