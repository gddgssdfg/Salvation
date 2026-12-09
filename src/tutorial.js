export const LESSONS = [
 {id:'move',title:'先站稳脚步',text:'WASD / 方向键移动。普通攻击自动进行，靠近敌人即可交战。移动一小段路试试。'},
 {id:'dash',title:'给自己留条退路',text:'按空格向移动方向冲刺，可短暂无敌；再次使用需要等待冷却。'},
 {id:'skill',title:'主动破局',text:'按 Q / R / F / X 或点击技能按钮释放技能。消耗灵力，冷却结束后可再次使用。'},
 {id:'map',title:'认清归路',text:'按 M 或点击小地图查看肺境，地图打开时暂停战斗。青色是恢复泉，赭色是驻守试炼。'}
];
export class Tutorial {
 constructor(){this.completed=new Set();this.distance=0;this.last=null;this.dismissed=false;}
 get current(){return this.dismissed?null:LESSONS.find(s=>!this.completed.has(s.id))||null;}
 action(id){if(LESSONS.some(s=>s.id===id))this.completed.add(id);}
 sample(player){if(this.last)this.distance+=Math.hypot(player.x-this.last.x,player.y-this.last.y);this.last={x:player.x,y:player.y};if(this.distance>=100)this.action('move');}
 skip(){this.dismissed=true;}
}
