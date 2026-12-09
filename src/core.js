import {TECHNIQUES} from './weapon-techniques.js';
import {cycleStyle} from './cycle-styles.js';
import {CHAPTER_ORDER,CYCLE_HP,recentCase,cleanBestTimes,offhandUnlocked} from './chapter-progress.js';
import {createPulseMachine} from './pulse-machine.js';
import {updateSpleenCaster} from './spleen-combat.js';
import {updateHeartPulse,updateTide} from './sequence-combat.js';
import {MARK_AFTERGLOW,markContainsPlayer} from './ground-danger.js';
import {TRIAL_WAVES,spawnTrialWave} from './trial-waves.js';
import {updateLungElite} from './lung-elite.js';
import {updateLiverElite,updateStoneElite} from './liver-elite.js';
import {updateLiverBoss,bossProtected} from './liver-boss.js';
import {LIVER_BOSS} from './data/liver-boss.js';
import {updateLiverCaster,updateVineCaster,updateVines} from './liver-combat.js';
import {pickEvents,pickOutcome,applyEncounterEffects} from './encounters.js';
import {medicineOutcome} from './medicine.js';
import {cleanForge,applyForge} from './progression.js';
import { applyDailyBonus } from './daily.js';
import {createChapter} from './chapters.js';
import { WEAPONS, weaponById, pointInAttack } from './weapons.js';
import { elementalMultiplier, resonanceFor } from './elements.js';
export { WORLD, TIMING } from './world.js';
export const ELEMENTS = [
  { id: 'earth', name: '土', note: '宫', color: '#d5b46e', pair: ['strength', 'endurance'], hz: 261.63 },
  { id: 'metal', name: '金', note: '商', color: '#e0e4ce', pair: ['intellect', 'endurance'], hz: 293.66 },
  { id: 'wood', name: '木', note: '角', color: '#7bc28e', pair: ['agility', 'spirit'], hz: 329.63 },
  { id: 'fire', name: '火', note: '徵', color: '#e58a64', pair: ['strength', 'agility'], hz: 392 },
  { id: 'water', name: '水', note: '羽', color: '#73b7d0', pair: ['spirit', 'intellect'], hz: 440 }
];
export const STATS = [
  { id: 'strength', name: '力量', desc: '每点 +2 武器基础伤害' },
  { id: 'agility', name: '敏捷', desc: '每点 +2% 攻速、+3 移速' },
  { id: 'spirit', name: '精神', desc: '每点 +8 蓝量、+4% 技能伤害' },
  { id: 'intellect', name: '智力', desc: '每点 -2% 技能冷却、-2% 升级经验（上限 30%）' },
  { id: 'endurance', name: '耐力', desc: '每点 +10 血量、+1 防御' }
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const TALENTS = [
  { id:'revive', name:'命悬一线', cost:8, desc:'每局首次倒下时，恢复 40% 气血并获得 3 秒无敌' },
  { id:'spring', name:'药引通脉', cost:5, desc:'恢复泉额外恢复 20 气血、15 灵力' },
  { id:'insight', name:'洞见经络', cost:5, desc:'探索范围扩大，秘境驻守时间缩短 3 秒，每局重抽 +1' },
  { id:'reserves', name:'丹田余蕴', cost:6, desc:'每次完成升级恢复 10 灵力，击败小首领恢复 20 气血' },
  { id:'recovery', name:'向生而行', cost:8, requires:'revive', desc:'每次选择升级额外恢复 8 气血' },
  { id:'supplies', name:'随身药囊', cost:6, requires:'spring', desc:'开局额外携带 1 份槟榔和 1 份香烟，副作用仍然生效' },
  { id:'dashguard', name:'步罡护身', cost:7, requires:'insight', desc:'冲刺获得至少 8 点护盾，持续至少 2 秒；不叠加已有护盾' },
  { id:'siphon', name:'聚散归元', cost:8, requires:'reserves', desc:'每击败 5 个敌人恢复 4 灵力，不超过上限' }
];
export function emptySave() { return { version: 1, mainWeapon:'sword', offhand:null, completedCycles:0, chapterBest:{}, recentCases:[], chapterClears:Object.fromEntries(CHAPTER_ORDER.map(id=>[id,false])), firstClearRewarded:Object.fromEntries(CHAPTER_ORDER.map(id=>[id,false])), currency: 0, stats: Object.fromEntries(STATS.map(s => [s.id, 0])), talents: Object.fromEntries(TALENTS.map(t=>[t.id,false])), forge:cleanForge(), runs: 0, wins: 0 }; }
export function sanitizeSave(value) {
  const result = emptySave();
  if (!value || value.version !== 1) return result;
  const integer = (v, max) => Number.isSafeInteger(v) ? clamp(v, 0, max) : 0;
  result.currency = integer(value.currency, 1e6); result.forge=cleanForge(value.forge);
  result.chapterBest=cleanBestTimes(value.chapterBest);
  if (Array.isArray(value.recentCases)) result.recentCases=value.recentCases.slice(0,5).map(recentCase).filter(Boolean);
  result.completedCycles = integer(value.completedCycles, 1e6);
  for (const id of CHAPTER_ORDER) result.chapterClears[id] = value.chapterClears?.[id] === true;
  result.mainWeapon=weaponById(value.mainWeapon).id;
  if (offhandUnlocked(result) && WEAPONS.some(w=>w.id===value.offhand)) result.offhand=value.offhand;
  for(const id of CHAPTER_ORDER)result.firstClearRewarded[id]=value.firstClearRewarded?.[id]===true;
  result.runs = integer(value.runs, 1e6); result.wins = Math.min(result.runs, integer(value.wins, 1e6));
  for (const stat of STATS) result.stats[stat.id] = integer(value.stats?.[stat.id], 100);
  for (const talent of TALENTS) result.talents[talent.id] = value.talents?.[talent.id] === true;
  return result;
}
export function elementsFor(stats) { return Object.fromEntries(ELEMENTS.map(e => [e.id, (stats[e.pair[0]] + stats[e.pair[1]]) / 2])); }
export function buyStat(save, id) {
  if (!STATS.some(s => s.id === id) || save.currency < 1 || save.stats[id] >= 100) return false;
  save.currency--; save.stats[id]++; return true;
}
export function buyTalent(save,id) {
  const talent=TALENTS.find(t=>t.id===id);if(!talent||save.talents[id]||save.currency<talent.cost||(talent.requires&&!save.talents[talent.requires]))return false;
  save.currency-=talent.cost;save.talents[id]=true;return true;
}
export const UPGRADES = [
  { id: 'damage', glyph: '锋', title: '淬锋', desc: '武器基础伤害 +7', apply: g => { g.player.damage += 7; } },
  { id: 'sword', glyph: '剑', title: '分光化影', desc: '环刃或箭矢数量 +1，至多六枚', available: g => ['sword','dual','bow'].includes(g.weapon.id) && g.player.swords < 6, apply: g => { g.player.swords++; } },
  { id: 'speed', glyph: '疾', title: '御风', desc: '武器攻速 +18%，移动速度 +8', apply: g => { g.player.orbitSpeed *= 1.18; g.player.speed += 8; } },
  { id: 'range', glyph: '游', title: '长虹', desc: '攻击范围增加（受武器上限限制）', available: g => g.player.range < g.weapon.maxRange, apply: g => { g.player.range = Math.min(g.weapon.maxRange, g.player.range + (g.weapon.id==='bow'?60:12)); } },
  { id: 'health', glyph: '生', title: '固本培元', desc: '血量上限 +25，并恢复 35 点血量', apply: g => { g.player.maxHp += 25; g.player.hp = Math.min(g.player.maxHp, g.player.hp + 35); } },
  { id: 'mana', glyph: '泉', title: '灵泉', desc: '蓝量上限 +20，回蓝每秒 +1，恢复 20 蓝量', apply: g => { g.player.maxMp += 20; g.player.regen += 1; g.player.mp = Math.min(g.player.maxMp, g.player.mp + 20); } },
  { id: 'skill', glyph: '阵', title: '术法精研', desc: '技能伤害 +25%，冷却缩短 10%（最低 3 秒）', apply: g => { g.player.skillPower *= 1.25; g.player.skillMaxCd = Math.max(3, g.player.skillMaxCd * .9); g.player.cooldownScale *= .9; } },
  { id: 'guard', glyph: '御', title: '金钟护体', desc: '防御 +3，每次受伤至少承受 1 点伤害', apply: g => { g.player.armor += 3; } },
  { id: 'magnet', glyph: '引', title: '引灵诀', desc: '经验吸收距离 +40，移动速度 +5', apply: g => { g.player.magnet += 40; g.player.speed += 5; } },
  { id:'gown',glyph:'衣',title:'宽松病号服',desc:'血量上限 +30、防御 +3；移速 -8',apply:g=>{g.player.maxHp+=30;g.player.hp+=30;g.player.armor+=3;g.player.speed=Math.max(80,g.player.speed-8);} },
  { id:'drip',glyph:'滴',title:'随身输液架',desc:'回蓝每秒 +1.5、蓝量上限 +20；移速 -10',apply:g=>{g.player.regen+=1.5;g.player.maxMp+=20;g.player.speed=Math.max(80,g.player.speed-10);} },
  { id:'bill',glyph:'账',title:'未结清的账单',desc:'武器伤害 +20%；血量上限 -15（至少保留 40）',available:g=>g.player.maxHp>40,apply:g=>{g.player.damage*=1.2;g.player.maxHp=Math.max(40,g.player.maxHp-15);g.player.hp=Math.min(g.player.hp,g.player.maxHp);} },
  { id:'permit',glyph:'归',title:'提前出院证明',desc:'技能伤害 +30%；每秒回蓝 -0.5（至少保留 0.5）',apply:g=>{g.player.skillPower*=1.3;g.player.regen=Math.max(.5,g.player.regen-.5);} }
];
function recoveryLabel(hp, mp) {
  const parts=[];
  const amount=n=>n<.05?'<0.1':Number(n.toFixed(1));
  if(hp>0) parts.push('气血 +'+amount(hp));
  if(mp>0) parts.push('灵力 +'+amount(mp));
  return parts.join(' · ');
}
export class Game {
  constructor(save = emptySave(), rng = Math.random, options = {}) {
    this.chapter=createChapter(options.daily?'lung':options.chapter);
    this.daily = options.daily || null; this.rng = rng; this.meta = sanitizeSave(this.daily?emptySave():save); const s = this.meta.stats;
    this.style = cycleStyle(this.meta.completedCycles ? options.style : 'plain');
    this.phase = 'playing'; this.time = 0; this.kills = 0; this.level = 1; this.xp = 0; this.nextXp = 12;
    this.enemies = []; this.drops = []; this.effects = []; this.numbers = []; this.events = [];
    this.spawnClock = .8; this.enemyId = 0; this.bossesKilled = 0; this.spawnedMilestones = new Set();
    this.pendingMedicine=0;this.medicineHistory=[];this.buildHistory=[];this.rerolls=1+(this.meta.talents.insight?1:0);
    this.choices = []; this.lastResult = null; this.autoSkill = false; this.orbit = 0;
    this.hazards=[];this.vineTick=0;
    this.technique=null;
    this.techniqueTime=0;
    this.handTotals={main:{hits:0,damage:0},off:{hits:0,damage:0}};
    this.weapon=weaponById(options.weapon??this.meta.mainWeapon);this.projectiles=[];this.zones=[];this.attackClock=.1;
    this.offhand = !this.daily && offhandUnlocked(this.meta) ? WEAPONS.find(w=>w.id===(options.offhand===undefined?this.meta.offhand:options.offhand)) || null : null;
    this.landmarks = this.chapter.LANDMARKS.map(p => ({ ...p, ward:this.daily?undefined:p.ward, wave:p.kind==='trial'?TRIAL_WAVES[this.chapter.id]:undefined, completed: false, progress: 0, active: false }));
    this.discovered = new Set(); this.lastTile = -1; this.flow = null; this.secretsCompleted = 0; this.dailyReward=0;
    const startHp = 100 + s.endurance * 10 + this.meta.completedCycles * CYCLE_HP;
    this.player = { ...this.chapter.SPAWN, hp:startHp, maxHp:startHp,
      mp: 70 + s.spirit * 8, maxMp: 70 + s.spirit * 8, speed: 162 + s.agility * 3, damage: this.weapon.damage + s.strength * 2,
      armor: s.endurance, swords: this.weapon.count, range: this.weapon.range, orbitSpeed: this.weapon.speed * (1 + s.agility * .02), magnet: 100,
      moving:false,motionClock:0,faceX:1,attackTime:0,boltPierce:1,dashMaxCd:2.8,regen: 3, hurtFlash: 0, invuln: 0, dashCd: 0, dashTime: 0, dx: 0, dy: 1, skillCd: 0,
      skillMaxCd: this.weapon.skills[0].cd * (1 - Math.min(.3, s.intellect * .02)), skillPower: 1 + s.spirit * .04, element: null,elements:[],resonanceCd:0,
      skillRanks:[0,0,0,0],skillCds:[0,0,0,0],cooldownScale:1-Math.min(.3,s.intellect*.02),shield:0,shieldTime:0,hasteTime:0,revives:this.meta.talents.revive?1:0,
      betel:1,smoke:1,betelTime:0,smokeTime:0,itemCd:0 };
    if(this.style.id==='flow') this.player.regen-=1;
    if(this.style.id==='ward') this.rerolls--;
    applyForge(this.player,this.weapon.id,this.meta.forge[this.weapon.id]);
    if (this.offhand) {
      const w=this.offhand;
      const stats={damage:w.damage+s.strength*2, range:w.range, swords:w.count, boltPierce:1, armor:0, regen:0, dashMaxCd:0};
      applyForge(stats,w.id,this.meta.forge[w.id]);
      stats.damage *= .70;
      this.offhandStats=stats;
      if (w.id!==this.weapon.id) {
        this.player.armor+=stats.armor;
        this.player.regen+=stats.regen;
        this.player.dashMaxCd+=stats.dashMaxCd;
      }
      this.offhandClock=w.interval/2;
    }
    if(this.meta.talents.supplies){this.player.betel++;this.player.smoke++;}
    this.nextXp = this.xpThreshold();
    if(this.daily){applyDailyBonus(this.player,this.daily.element);if(this.daily.personal)applyDailyBonus(this.player,this.daily.personal,.5);
      const trials=this.landmarks.filter(p=>p.kind==='trial');
      if(this.daily.lucky!==null && trials.length){const a=this.daily.lucky; trials.sort((aPoint,bPoint)=>((bPoint.x-this.chapter.SPAWN.x)*Math.cos(a)+(bPoint.y-this.chapter.SPAWN.y)*Math.sin(a))-((aPoint.x-this.chapter.SPAWN.x)*Math.cos(a)+(aPoint.y-this.chapter.SPAWN.y)*Math.sin(a)));trials[0].dailyLucky=true;trials[0].name+=' · 今日财位';}
    }
    this.encounterHistory=[];this.activeEncounter=null;this.encounterResult=null;
    const sites=this.chapter.encounterSites;
    pickEvents(this.rng,sites.length,this.chapter.encounterPool).forEach((event,i)=>{const [x,y]=sites[i];const point=this.chapter.FLOOR.filter(t=>this.chapter.canOccupy(t.x,t.y,20)&&this.landmarks.every(l=>Math.hypot(l.x-t.x,l.y-t.y)>160)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(point)this.landmarks.push({id:'encounter-'+i,kind:'encounter',name:event.title,x:point.x,y:point.y,radius:55,completed:false,event});});
    if(this.chapter.id==='lung' && !this.daily){
      const eastTrial=this.landmarks.find(l=>l.id==='trial-east');
      eastTrial.pulseSpots=[];
      eastTrial.pulsesLit=0;
      const altar=this.landmarks.find(l=>l.kind==='altar');
      altar.event=createPulseMachine(this.rng);
      altar.name=altar.event.title;
    }
    this.updateExploration();
  }
  updateExploration() {
    const index = this.chapter.tileAt(this.player.x, this.player.y); if (index === this.lastTile) return;
    this.lastTile = index; this.flow = this.chapter.createFlow(this.player);
    const col = index % this.chapter.WORLD.cols, row = Math.floor(index / this.chapter.WORLD.cols);
    const radius=this.meta.talents.insight?10:8;
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy > radius*radius) continue;
      const x = col + dx, y = row + dy, i = y * this.chapter.WORLD.cols + x;
      if (x >= 0 && x < this.chapter.WORLD.cols && y >= 0 && y < this.chapter.WORLD.rows && this.chapter.TILES[i]) this.discovered.add(i);
    }
  }
  canChallengeEarly() {
    return this.chapter.id === "lung" && !this.daily && this.time >= this.chapter.TIMING.elites[1] && !this.spawnedMilestones.has(this.chapter.TIMING.boss);
  }
  nearbyLandmark() { return this.landmarks.find(l => !l.completed && (['spring', 'trial','encounter'].includes(l.kind) || (l.event?.id==='pulse_machine' && this.time>=90)) && distance(l, this.player) < (l.kind === 'trial' ? l.radius : 80)) || (this.canChallengeEarly() && this.landmarks.find(l => l.completed && l.kind === 'trial' && distance(l,this.player)<l.radius)); }
  springRecovery() {
    const p=this.player, boosted=this.meta.talents.spring;
    const hp=Math.max(0,Math.min(p.maxHp-p.hp,boosted?65:45));
    const mp=Math.max(0,Math.min(p.maxMp-p.mp,boosted?50:35));
    return {hp,mp,label:recoveryLabel(hp,mp)};
  }
  interact() {
    if (this.phase !== 'playing') return false;
    const point = this.nearbyLandmark(); if (!point || point.active) return false;
    if (point.completed && point.kind === 'trial' && this.canChallengeEarly()) {
      this.spawnedMilestones.add(this.chapter.TIMING.boss);
      this.earlyChallengeAt = this.time;
      this.spawn('boss');
      this.emit('boss', {kind:'boss'});
      return true;
    }
    if(point.kind==='encounter'||point.event?.id==='pulse_machine'){this.activeEncounter=point;this.phase='encounter';this.emit('encounter');return true;}
    if (point.kind === 'spring') {
      const before={hp:this.player.hp,mp:this.player.mp};
      const {hp,mp}=this.springRecovery();
      if(hp===0 && mp===0) return false;
      point.completed=true;
      this.player.hp+=hp;
      this.player.mp+=mp;
      const recovery = this.recoveryFeedback(before);this.rewardPulse(point,'#91d4c6',65);
      this.emit('spring', { name: point.name, recovery });
    } else {
      point.active=true;
      if(point.pulseSpots){
        const offsets=[[0,-88],[80,48],[-80,48]];
        const order=Math.floor(this.rng()*6);
        point.pulseSpots=offsets.map((_,i)=>{
          const [dx,dy]=offsets[(order%3+(order<3?i:3-i))%3];
          return {x:point.x+dx,y:point.y+dy};
        });
      }
      if(point.wave){
        point.waveAngle=this.rng()*Math.PI*2;
        spawnTrialWave(this,point,point.wave.opening,point.waveAngle,point.wave.split);
      }else{
        for(let i=0;i<6;i++)this.spawn(i%2?'runner':'cell');
      }
      this.emit('trial',{name:point.name,hasPulses:!!point.pulseSpots,waveHint:point.wave?.hint});
    }
    return true;
  }
  deferEncounter(){
    const point=this.activeEncounter;
    if(this.phase!=='encounter' || point?.kind!=='encounter' || point.completed) return false;
    point.deferred=true;
    this.activeEncounter=null;
    this.phase='playing';
    return true;
  }
  chooseEncounter(id){
    const point=this.activeEncounter;if(this.phase!=='encounter'||!point||point.completed)return false;
    const choice=point.event.choices.find(c=>c.id===id);if(!choice || (choice.costMp && this.player.mp<choice.costMp))return false;
    const outcome=pickOutcome(choice,this.rng);point.completed=true;
    const changes=applyEncounterEffects(this.player,outcome.effects);
    this.encounterResult={eventId:point.event.id,title:point.name,choiceId:id,label:choice.label,text:outcome.text,changes};
    this.encounterHistory.push(this.encounterResult);this.phase='encounterResult';this.emit('encounterResult');return true;
  }
  closeEncounter(){if(this.phase!=='encounterResult')return false;this.activeEncounter=null;this.phase='playing';this.checkLevel();return true;}
  updateLandmarks(dt) {
    for (const l of this.landmarks) {
      if (!l.active || l.completed) continue;
      const duration=(this.meta.talents.insight?15:18)-(this.style.id==='ward'?4:0);l.duration=duration;
      l.progress = clamp(l.progress + (distance(l, this.player) < l.radius ? dt : -dt * .5), 0, duration);
      if(l.wave&&l.waveAngle!==undefined&&!l.reinforced&&l.progress>=duration/2&&l.progress<duration){
        l.reinforced=true;
        spawnTrialWave(this,l,l.wave.reinforce,l.waveAngle+Math.PI,l.wave.split);
        this.emit('trialReinforce',{name:l.name});
      }
      const spot=l.pulseSpots?.[l.pulsesLit];
      if(spot && distance(spot,this.player)<=20){
        const bonus=Math.min(2.5,duration-l.progress);
        l.progress+=bonus;
        l.pulsesLit++;
        this.rewardPulse(spot,'#92dfc9',32);
        this.emit('trialPulse',{count:l.pulsesLit,bonus});
      }
      if (l.progress >= duration) {
        const before={hp:this.player.hp,mp:this.player.mp};
        l.completed = true; l.active = false; if(l.dailyLucky)this.dailyReward+=2; this.secretsCompleted++; this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
        const recovery = this.recoveryFeedback(before);this.rewardPulse(l,'#e4c98b',l.radius);
        const extra = this.style.id==='ward' && this.secretsCompleted===1;
        this.emit('trialComplete', {name:l.name,recovery,reward:2+(l.dailyLucky?2:0),extra,ward:l.ward?.hint});
        this.grantUpgrade();
        if(extra) this.grantUpgrade();
      }
    }
  }
  rewardPulse(point,color,radius=35){
    if(this.effects.filter(f=>f.rewardCue).length>=12)return;
    this.effects.push({type:'ring',rewardCue:true,x:point.x,y:point.y,radius,color,life:.65,maxLife:.65});
  }
  recoveryFeedback(before){
    const p=this.player;
    const recovery=recoveryLabel(p.hp-before.hp,p.mp-before.mp);
    if(recovery)this.numbers.push({x:p.x,y:p.y-42,text:recovery,life:1,color:'#b8e5cd'});
    return recovery || '实际恢复 0';
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  useItem(id){
    const p=this.player;if(this.phase!=='playing'||!['betel','smoke'].includes(id)||p[id]<=0||p.itemCd>0)return false;
    const before={hp:p.hp,mp:p.mp};p[id]--;p.itemCd=1.2;
    if(id==='betel'){p.hp=Math.min(p.maxHp,p.hp+40);p.betelTime=25;}
    else{p.mp=Math.min(p.maxMp,p.mp+35);p.smokeTime=25;}
    const recovery = this.recoveryFeedback(before);this.rewardPulse(p,id==='betel'?'#cfa485':'#a1cbd4');
    this.emit('item',{id,recovery});return true;
  }
  xpThreshold() { return Math.ceil((12 + (this.level - 1) * 7) * (1 - Math.min(.3, this.meta.stats.intellect * .02))); }
  mainAttackRange() {
    return this.player.range*(this.technique?.reach??1);
  }
  mainAttackDamage() {
    const power=this.techniqueTime>0 ? this.technique.dashPower : this.technique?.power??1;
    return this.player.damage*power;
  }
  swords() {
    const blades=[];
    const append=(range,phase,count,offhand)=>{
      for(let i=0;i<count;i++){
        const angle=phase+i*2*Math.PI/count;
        blades.push({x:this.player.x+Math.cos(angle)*range,y:this.player.y+Math.sin(angle)*range,angle,offhand});
      }
    };
    if(this.weapon.pattern==='orbit') append(this.mainAttackRange(),this.orbit,this.player.swords,false);
    if(this.offhand?.pattern==='orbit'){
      const count=Math.min(this.offhandStats.swords,8-blades.length);
      const phase=this.orbit*this.offhand.speed/this.weapon.speed+Math.PI/Math.max(2,blades.length);
      append(this.offhandStats.range,phase,count,true);
    }
    return blades;
  }
  spawn(kind = 'cell', at = null) {
    const configs = {
      cell: { hp: 27, speed: 35, radius: 10, damage: 10, xp: 3, color: '#9d9878' },
      runner: { hp: 18, speed: 67, radius: 8, damage: 8, xp: 3, color: '#c0806b' },
      tank: { hp: 75, speed: 24, radius: 15, damage: 17, xp: 6, color: '#7c9c8b' },
      elite: { hp: 380, speed: 31, radius: 23, damage: 22, xp: 22, color: '#c59c6e' },
      boss: { hp: 2600, speed: 45, radius: 28, damage: 28, xp: 60, color: '#d27c64' }
    };
    if(this.chapter.id==='liver'&&kind==='runner')Object.assign(configs.runner,{hp:36,speed:30,xp:4,color:'#a8ba78'});
    if(this.chapter.id==='liver'&&kind==='tank')Object.assign(configs.tank,{hp:60,speed:24,xp:6,color:'#718a58'});
    if(this.chapter.id==='liver'&&kind==='boss')Object.assign(configs.boss,{hp:LIVER_BOSS.stats.hp,speed:LIVER_BOSS.stats.speed,radius:LIVER_BOSS.stats.radius,damage:LIVER_BOSS.stats.contactDamage});
    const c = configs[kind], scale = kind === 'boss' || kind === 'elite' ? 1 : 1 + this.time / 260;
    const position=at??this.chapter.spawnPosition(this.player,this.rng,c.radius,this.daily?.danger);
    const e = { name:kind==='boss'?this.chapter.bossName:this.chapter.id==='liver'&&kind==='runner'?'孢囊木祟':this.chapter.id==='liver'&&kind==='tank'?'蔓芽':undefined,id: ++this.enemyId, kind, x: position.x, y: position.y, ...c, hp: c.hp * scale, maxHp: c.hp * scale, age: 0, hits: {}, pulse: 4, flash: 0, warmup: 1.1, warmupDuration: 1.1, element:({cell:'wood',runner:'fire',tank:'earth',elite:'water',boss:'metal'})[kind] };
    if(this.chapter.id==='lung'&&kind==='boss'){
      e.wards=this.landmarks.filter(l=>l.completed&&l.ward).map(l=>l.ward);
    }
    if(this.chapter.id==='liver'&&kind==='elite'){this.liverEliteCount=(this.liverEliteCount||0)+1;if(this.liverEliteCount%2===0)Object.assign(e,{waterElite:true,name:'水蛊 · 腹影',hp:460,maxHp:460,speed:30,radius:22,damage:14});else Object.assign(e,{stoneElite:true,name:'结石 · 肝痹',hp:540,maxHp:540,speed:34,radius:24,damage:18});}
    if (this.chapter.id === 'heart' && kind === 'elite') {
      this.heartEliteCount = (this.heartEliteCount || 0) + 1;
      const first = this.heartEliteCount === 1;
      e.name = first ? '守脉 · 初搏' : '守脉 · 复搏';
      e.pulseRings = first ? [100] : [100, 180];
      e.element = 'fire';
    }
    if (this.chapter.id === 'spleen' && (kind === 'boss' || kind === 'elite')) {
      e.element = 'earth';
      if (kind === 'elite') e.name = '碾谷石俑';
    }
    if (this.chapter.id === 'kidney' && (kind === 'boss' || kind === 'elite')) {
      e.element = 'water';
      if (kind === 'elite') e.name = '分水使';
    }
    this.enemies.push(e); return e;
  }
  dash() {
    const p = this.player;
    if (this.phase !== 'playing' || p.dashCd > 0) return false;
    if(this.style.id==='flow' && p.mp<p.maxMp && this.nearest(100)) {
      const gained=Math.min(9,p.maxMp-p.mp);
      p.mp+=gained;
      this.numbers.push({x:p.x,y:p.y-32,text:'踏息 +'+Number(gained.toFixed(1)),life:.7,color:'#a7dcd5'});
      this.emit('flowRecovery',{gained});
    }
    this.techniqueTime=this.technique?.dashWindow??0;
    p.dashCd = p.dashMaxCd; p.dashTime = .19; p.invuln = Math.max(p.invuln, .3); if(this.meta.talents.dashguard){p.shield=Math.max(p.shield,8);p.shieldTime=Math.max(p.shieldTime,2);} this.emit('dash'); return true;
  }
  nearest(range=700) {
    return this.enemies.filter(e=>e.hp>0&&e.warmup<=0&&distance(e,this.player)<range).sort((a,b)=>distance(a,this.player)-distance(b,this.player)).find(e=>this.chapter.clearPath(this.player,e));
  }
  aim() { const target=this.nearest();return target?Math.atan2(target.y-this.player.y,target.x-this.player.x):Math.atan2(this.player.dy,this.player.dx); }
  fireBolts(angle,count,damage,range,pierce=1,visualKind=this.weapon.id==='bow'?'arrow':'needle',offhand=false) {
    for(let i=0;i<count;i++){
      const a=angle+(i-(count-1)/2)*.11;
      this.projectiles.push({x:this.player.x,y:this.player.y,angle:a,speed:520,damage,life:range/520,pierce,hitIds:new Set(),visualKind,offhand,color:offhand?this.offhand.color:this.weapon.color});
    }
  }
  areaAttack(origin,range,damage,kind='circle',angle=0,width=kind==='line'?28:.9,onHit=null,offhand=false) {
    let hits=0;
    for(const enemy of this.enemies) {
      if(enemy.hp<=0||enemy.warmup>0)continue;
      const inside=kind==='circle'?distance(enemy,origin)<range+enemy.radius:pointInAttack(origin,enemy,angle,range,width,kind==='cone');
      if(inside&&this.chapter.clearPath(origin,enemy)){this.hit(enemy,damage,offhand);if(onHit)onHit(enemy);hits++;}
    }
    return hits;
  }
  autoAttack(dt) {
    this.attackClock=this.attackHand(this.weapon,this.player,this.attackClock,dt,false);
    if(this.offhand) this.offhandClock=this.attackHand(this.offhand,this.offhandStats,this.offhandClock,dt,true);
  }
  attackHand(weapon,stats,clock,dt,offhand) {
    const pattern=weapon.pattern;
    if(pattern==='orbit')return clock;
    clock-=dt;
    if(clock>0)return clock;
    const technique=offhand?null:this.technique;
    const range=offhand?stats.range:this.mainAttackRange();
    const damage=offhand?stats.damage:this.mainAttackDamage();
    const target=this.nearest(range+30);
    if(!target)return 0;
    const p=this.player,angle=Math.atan2(target.y-p.y,target.x-p.x);
    p.attackTime=.4;
    if(pattern==='projectile')this.fireBolts(angle,stats.swords,damage,range,stats.boltPierce+(technique?.pierce??0),'arrow',offhand);
    else{
      const kind=pattern==='sweep'?'cone':pattern;
      const width=technique?.width??(pattern==='sweep'?1.6:pattern==='line'?28:.95);
      this.areaAttack(p,range,damage,kind,angle,width,pattern==='sweep'?e=>{e.slowTime=Math.max(e.slowTime||0,technique?.slow??1.2);}:null,offhand);
      this.effects.push({type:pattern==='line'?'slash':'sweep',x:p.x,y:p.y,angle,radius:range,width,life:.22,maxLife:.22,color:weapon.color});
    }
    return weapon.interval*(technique?.interval??1)/(p.orbitSpeed/this.weapon.speed)/(p.hasteTime>0?1.35:1);
  }
  skillCooldown(slot) {return slot===0?this.player.skillCd:this.player.skillCds[slot];}
  skillDefinition(slot){
    const base=this.weapon.skills[slot];if(!base)return null;
    const rank=this.player.skillRanks[slot];
    return {...base,power:base.power*(1+.25*rank),duration:base.kind==='haste'?5+rank:base.kind==='bind'?4+rank:6,
      cooldown:Math.max(3,(slot===0?this.player.skillMaxCd:base.cd*this.player.cooldownScale)*(1-.05*rank))};
  }
  upgradePool(){
    const skills=this.weapon.skills.flatMap((skill,slot)=>{
      const rank=this.player.skillRanks[slot];if(rank>=3)return [];
      const effect=skill.kind==='haste'?'加速持续时间 +1 秒':skill.kind==='heal'?'恢复量增加基础值的25%':skill.kind==='shield'?'护盾增加基础值的25%':'伤害增加基础值的25%'+(skill.kind==='bind'?'，减速持续时间 +1 秒':'');
      return [{id:'skill-rank-'+slot,glyph:['壹','贰','叁','极'][slot],title:skill.name+' · 精修 '+(rank+1)+'/3',desc:effect+'；相对未精修冷却再减少5个百分点，最低3秒。灵力消耗不变。',apply:g=>{g.player.skillRanks[slot]=Math.min(3,g.player.skillRanks[slot]+1);}}];
    });
    const techniques=this.daily || this.level<3 || this.technique ? [] : TECHNIQUES[this.weapon.id].map(technique=>({
      id:technique.id,glyph:this.weapon.glyph,title:technique.name,desc:technique.desc,technique,
      apply:g=>{g.technique=technique;}
    }));
    return [...UPGRADES.filter(u=>!u.available||u.available(this)),...skills,...techniques];
  }
  skill(slot=0) {
    const p = this.player;
    const def=this.skillDefinition(slot);if(!def||this.phase!=='playing'||this.skillCooldown(slot)>0||p.mp<def.cost)return false;
    p.attackTime=.4;p.mp-=def.cost;if(slot===0)p.skillCd=def.cooldown;else p.skillCds[slot]=def.cooldown;
    let origin={x:p.x,y:p.y};const angle=this.aim(),damage=def.power*p.skillPower;
    if(def.kind==='heal')p.hp=Math.min(p.maxHp,p.hp+def.power);
    else if(def.kind==='shield'){p.shield=Math.max(p.shield,def.power);p.shieldTime=6;}
    else if(def.kind==='haste')p.hasteTime=def.duration;
    else if(def.kind==='volley')this.fireBolts(angle,def.count,damage,def.radius,slot===3?4:1,def.visualKind);
    else{
      if(def.kind==='rain'){const target=this.nearest(650);if(target)origin={x:target.x,y:target.y};}
      if(def.kind==='rush'){this.chapter.moveActor(p,p.dx*150,p.dy*150,12);origin={x:p.x,y:p.y};p.invuln=Math.max(p.invuln,.6);this.updateExploration();}
      const kind=['line','cone'].includes(def.kind)?def.kind:'circle';
      const hits=this.areaAttack(origin,def.radius,damage,kind,angle,kind==='line'?28:1.1,def.kind==='bind'?e=>{e.slowTime=Math.max(e.slowTime||0,def.duration);}:null);
      if(def.kind==='drain')p.hp=Math.min(p.maxHp,p.hp+Math.min(25,hits*4));
      if(def.kind==='storm')this.zones.push({...origin,radius:def.radius,damage,ticks:2,timer:.4});
      this.effects.push({type:kind==='line'?'slash':kind==='cone'?'sweep':'ring',...origin,angle,width:1.1,radius:def.radius,life:.55,maxLife:.55,color:this.weapon.color});
    }
    this.emit('skill', { element: p.element,slot }); this.cleanDead(); return true;
  }
  hit(enemy, amount, offhand=false) {
    if (enemy.hp <= 0||bossProtected(enemy)) return;
    const weapon=offhand?this.offhand:this.weapon;
    const p=this.player,elements=offhand?[]:p.elements.length?p.elements:(p.element?[p.element]:[]),resonances=resonanceFor(elements);
    amount*=elementalMultiplier(elements,enemy.element,elementsFor(this.meta.stats))*(p.smokeTime>0?.85:1);
    let critical=false;
    if(elements.includes('metal')&&this.rng()<.15){critical=true;amount*=elements.includes('earth')?2:1.7;}
    if(elements.includes('fire')){enemy.burnTime=2.5;enemy.burnPower=Math.max(enemy.burnPower||0,amount*.16*(elements.includes('wood')?1.5:1));}
    if(elements.includes('water'))enemy.slowTime=Math.max(enemy.slowTime||0,2);
    if(elements.includes('wood'))p.hp=Math.min(p.maxHp,p.hp+(elements.includes('water')?.65:.35));
    if(elements.includes('earth')){
      if(p.shield<20)p.shield=Math.min(20,p.shield+(elements.includes('fire')?2:1));p.shieldTime=Math.max(p.shieldTime,2);
      const d=Math.max(1,distance(enemy,p));this.chapter.moveActor(enemy,(enemy.x-p.x)/d*10,(enemy.y-p.y)/d*10,14);
    }
    if(elements.includes('metal')&&elements.includes('water'))p.mp=Math.min(p.maxMp,p.mp+.6);
    if(resonances.length&&p.resonanceCd<=0){p.resonanceCd=5;this.emit('resonance',{resonances});this.effects.push({type:'ring',x:p.x,y:p.y,radius:110,life:.45,maxLife:.45,color:'#a3d9b1'});}
    if(this.effects.filter(f=>f.type==='impact').length<48)this.effects.push({type:'impact',x:enemy.x,y:enemy.y,angle:Math.atan2(enemy.y-p.y,enemy.x-p.x),radius:critical?23:15,life:.18,maxLife:.18,color:weapon.color});
    const hand=this.handTotals[offhand?'off':'main'];
    hand.hits++;
    hand.damage+=Math.min(enemy.hp,amount);
    enemy.healthReveal=1.2; enemy.hp -= amount; enemy.flash = .09;enemy.recoil=.24;if(weapon.pattern==='orbit'&&p.attackTime<=0)p.attackTime=.4; this.emit('hit',{weapon:weapon.id,element:offhand?null:p.element,offhand,critical});
    this.numbers.push({ x: enemy.x, y: enemy.y - enemy.radius, text: String(Math.round(amount))+(critical?'!':''), life: .6, color: critical?'#fff1b0':'#f2d69e' });
  }
  cleanDead() {
    if(this.phase==='ended')return;
    const dead = this.enemies.filter(e => e.hp <= 0);
    for (const e of dead) {
      const trial=e.trialId&&this.landmarks.find(l=>l.id===e.trialId);
      if(trial?.active&&trial.duration&&distance(trial,this.player)<trial.radius){
        trial.progress+=Math.min(.75,Math.max(0,trial.duration-trial.progress));
      }
      this.kills++;if(this.meta.talents.siphon&&this.kills%5===0)this.player.mp=Math.min(this.player.maxMp,this.player.mp+4);
      const penalty = this.enemies.some(other => other.kind === 'elite' && other.hp > 0 && other.age > 35);
      this.drops.push({ x: e.x, y: e.y, type: 'xp', value: Math.max(1, Math.floor(e.xp * (penalty && e.kind !== 'elite' ? .65 : 1))) });
      if (this.rng() < .045) this.drops.push({ x: e.x + 9, y: e.y, type: 'betel', value: 1 });
      else if (this.rng() < .05) this.drops.push({ x: e.x + 9, y: e.y, type: 'smoke', value: 1 });
      this.effects.push(e.kind==='cell'?{type:'cellDeath',x:e.x,y:e.y,radius:e.radius,life:.6,maxLife:.6,color:e.color}:{ type: 'burst', x: e.x, y: e.y, radius:e.radius, defeatKind:e.kind==='boss'?'boss':e.kind==='elite'?'elite':'normal', life: .35, maxLife: .35, color: e.color });
      if (e.kind === 'elite') {
        this.bossesKilled++; const pool=ELEMENTS.filter(e=>!this.player.elements.includes(e.id));const element = (pool.length?pool:ELEMENTS)[Math.floor(this.rng() * (pool.length||5))]; this.player.element = element.id;
        if(!this.player.elements.includes(element.id)){if(this.player.elements.length>=3)this.player.elements.shift();this.player.elements.push(element.id);}
        if(this.meta.talents.reserves)this.player.hp=Math.min(this.player.maxHp,this.player.hp+20);
        this.pendingMedicine++;this.emit('enchant', { element }); this.grantUpgrade();
      }
      if (e.kind === 'boss') this.bossesKilled++;
    }
    this.enemies = this.enemies.filter(e => e.hp > 0);
    if(dead.some(e=>e.kind==='boss')){this.pendingMedicine=0;this.pendingUpgrades=0;this.choices=[];this.events=this.events.filter(e=>!['upgrade','medicine'].includes(e.type));this.finish(true);}
  }
  grantUpgrade(offerTechniques=false) {
    if (this.phase === 'ended') return;
    if (this.phase === 'upgrade') { this.pendingUpgrades = (this.pendingUpgrades || 0) + 1; return; }
    this.phase = 'upgrade';
    const all=this.upgradePool();
    const featured=offerTechniques?all.filter(c=>c.technique):[];
    const pool=featured.length?all.filter(c=>!c.technique):all;
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    this.choices = [...featured,...pool].slice(0,3); this.emit('upgrade');
  }
  openMedicine(){
    if(this.phase==='ended'||this.pendingMedicine<=0)return false;
    this.phase='medicine';this.emit('medicine');return true;
  }
  chooseMedicine(id){
    if(this.phase!=='medicine'||this.pendingMedicine<=0||!medicineOutcome(id,.5))return false;
    const outcome=medicineOutcome(id,id==='risky'?this.rng():.5),p=this.player;
    this.pendingMedicine--;this.phase='playing';
    let revived=false;
    if(outcome.lethal){
      if(p.revives>0){p.revives--;p.hp=Math.ceil(p.maxHp*.4);p.invuln=3;revived=true;this.emit('revive');}
      else p.hp=0;
    }else p.hp=Math.max(1,p.hp-p.maxHp*outcome.loss);
    const record={id,...outcome,revived};this.medicineHistory.push(record);this.emit('medicineResult',record);
    if(p.hp<=0){this.finish(false,false,'药箱冒险的致命副作用');return true;}
    for(let i=0;i<outcome.bonus;i++)this.grantUpgrade();
    if(this.phase==='playing'){if(this.pendingMedicine>0)this.openMedicine();else this.checkLevel();}
    return true;
  }
  reroll(){
    if(this.phase!=='upgrade'||this.rerolls<=0)return false;
    const previous=new Set(this.choices.map(c=>c.id));
    const pool=this.upgradePool().filter(u=>!previous.has(u.id));
    if(pool.length<3)return false;
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    this.choices=pool.slice(0,3);this.rerolls--;this.emit('reroll');return true;
  }
  choose(id) {
    if (this.phase !== 'upgrade') return false;
    const choice = this.choices.find(c => c.id === id); if (!choice) return false;
    this.buildHistory.push({id:choice.id,title:choice.title});choice.apply(this);if(this.meta.talents.recovery)this.player.hp=Math.min(this.player.maxHp,this.player.hp+8);if(this.meta.talents.reserves)this.player.mp=Math.min(this.player.maxMp,this.player.mp+10); this.choices = []; this.phase = 'playing'; this.emit('chosen');
    if (this.pendingUpgrades > 0) { this.pendingUpgrades--; this.grantUpgrade(); }
    else if(this.pendingMedicine>0)this.openMedicine();else this.checkLevel();
    return true;
  }
  checkLevel() {
    if (this.phase === 'playing' && this.xp >= this.nextXp) {
      this.xp -= this.nextXp; this.level++; this.nextXp = this.xpThreshold(); this.grantUpgrade(this.level===3);
    }
  }
  hurt(amount, source = '病祟袭击') {
    const p = this.player; if (p.invuln > 0 || this.phase === 'ended') return;
    const damage=Math.max(1,amount-p.armor+(p.betelTime>0?4:0)),absorbed=Math.min(p.shield,damage);p.shield-=absorbed;
    p.hp = Math.max(0, p.hp - damage+absorbed); p.invuln = .7; p.hurtFlash = .25; this.emit('hurt');
    this.numbers.push({x:p.x,y:p.y-40,text:damage===absorbed?'格挡':`-${Math.ceil(damage-absorbed)}`,life:.7,color:damage===absorbed?'#b5e5ef':'#ffb0a0'});
    if(p.hp<=0&&p.revives>0){p.revives--;p.hp=Math.ceil(p.maxHp*.4);p.invuln=3;this.emit('revive');}
    else if (p.hp <= 0) this.finish(false,false,source);
  }
  finish(win, abandoned = false, defeatCause = null) {
    if (this.phase === 'ended') return this.lastResult;
    this.phase = 'ended';
    const reward = abandoned ? 0 : Math.floor(this.kills / 18) + this.bossesKilled * 2 + this.secretsCompleted * 2 + this.dailyReward + (win ? 5 : 0);
    this.lastResult = { mainWeapon:this.weapon.id,offhand:this.offhand?.id??null,technique:this.technique?.id??null,chapter:this.chapter.id, style:this.style.id, cycle:this.meta.completedCycles+1, defeatCause, win, abandoned, kills: this.kills, time: this.time, level: this.level, reward, daily: this.daily ? {date:this.daily.date,mode:this.daily.mode} : null, secrets: this.secretsCompleted, explored: Math.round(this.discovered.size / this.chapter.FLOOR.length * 100) };
    this.emit('end', { result: this.lastResult }); return this.lastResult;
  }
  update(dt, input = {}) {
    if (this.phase !== 'playing') return;
    dt = clamp(dt, 0, .05); this.time += dt; const p = this.player;
    this.techniqueTime=Math.max(0,this.techniqueTime-dt);
    for (const key of ['attackTime','hurtFlash', 'invuln', 'dashCd', 'dashTime', 'skillCd','shieldTime','hasteTime','resonanceCd','betelTime','smokeTime','itemCd']) p[key] = Math.max(0, p[key] - dt);
    for(let i=1;i<4;i++)p.skillCds[i]=Math.max(0,p.skillCds[i]-dt);if(!p.shieldTime)p.shield=0;
    p.mp = Math.min(p.maxMp, p.mp + p.regen * dt);
    if(p.betelTime>0&&p.smokeTime>0){p.hp=Math.max(1,p.hp-2*dt);p.mp=Math.min(p.maxMp,p.mp+4*dt);}
    updateVines(this,dt);if(this.phase==='ended')return;
    let mx = Number(input.right || 0) - Number(input.left || 0), my = Number(input.down || 0) - Number(input.up || 0);
    const len = Math.hypot(mx, my); if (len) { mx /= len; my /= len; p.dx = mx; p.dy = my; }
    if (p.dashTime > 0) { mx = p.dx * 3.8; my = p.dy * 3.8; }
    const haste=p.hasteTime>0?1.35:1,terrainSlow=p.vineSlow&&p.dashTime<=0?.65:1;
    const beforeMove={x:p.x,y:p.y};
    this.chapter.moveActor(p, mx * p.speed * haste * terrainSlow * dt, my * p.speed * haste * terrainSlow * dt, 12);
    p.moving=Math.hypot(p.x-beforeMove.x,p.y-beforeMove.y)>.01;if(p.moving){p.motionClock+=dt;if(mx)p.faceX=Math.sign(mx);}
    this.updateExploration(); this.updateLandmarks(dt);
    if (this.phase !== 'playing') return;
    this.orbit += p.orbitSpeed * haste * dt;
    // Auto-cast only Q; reserve other skills and their mana for player decisions.
    if(this.autoSkill==='all'){
      for(let slot=0;slot<4&&this.phase==='playing';slot++){
        const def=this.skillDefinition(slot);
        const useful=def.kind==='heal'?p.hp<=p.maxHp-def.power:def.kind==='shield'?p.shield<=0&&!!this.nearest(350):def.kind==='haste'?p.hasteTime<=0&&!!this.nearest(500):!!this.nearest(def.radius);
        if(useful)this.skill(slot);
      }
    }else if(this.autoSkill&&this.nearest(this.weapon.skills[0].radius))this.skill(0);
    if (this.phase !== 'playing') return;
    this.enemies=this.enemies.filter(e=>['elite','boss'].includes(e.kind)||distance(e,p)<1250);
    for (const [at, kind] of [...this.chapter.TIMING.elites.map(t => [t, 'elite']), [this.chapter.TIMING.boss, 'boss']]) {
      if (this.time >= at && !this.spawnedMilestones.has(at)) { this.spawnedMilestones.add(at); this.spawn(kind); this.emit('boss', { kind }); }
    }
    this.spawnClock -= dt;
    if (this.spawnClock <= 0 && this.enemies.length < 145) {
      const roll = this.rng(); this.spawn(this.time > 20 && roll < .22 ? 'runner' : this.time > 45 && roll < .45 ? 'tank' : 'cell');
      const penalty = this.enemies.some(e => e.kind === 'elite' && e.age > 35) ? .65 : 1;
      this.spawnClock = Math.max(.24, .9 - this.time / 500) * penalty;
    }
    const swords = this.swords();
    this.autoAttack(dt);
    for(const bolt of this.projectiles){
      bolt.life-=dt;const steps=Math.ceil(bolt.speed*dt/10);
      for(let step=0;step<steps&&bolt.life>0&&bolt.pierce>0;step++){
        bolt.x+=Math.cos(bolt.angle)*bolt.speed*dt/steps;bolt.y+=Math.sin(bolt.angle)*bolt.speed*dt/steps;
        if(!this.chapter.canOccupy(bolt.x,bolt.y,2)){bolt.life=0;break;}
        for(const e of this.enemies)if(e.hp>0&&e.warmup<=0&&!bolt.hitIds.has(e.id)&&distance(e,bolt)<e.radius+6){this.hit(e,bolt.damage,bolt.offhand);bolt.hitIds.add(e.id);bolt.pierce--;if(!bolt.pierce)break;}
      }
    }
    this.projectiles=this.projectiles.filter(b=>b.life>0&&b.pierce>0);
    for(const zone of this.zones){zone.timer-=dt;if(zone.timer<=0){zone.timer=.4;zone.ticks--;this.areaAttack(zone,zone.radius,zone.damage);this.effects.push({type:'ring',x:zone.x,y:zone.y,radius:zone.radius,life:.4,maxLife:.4,color:this.weapon.color});}}
    this.zones=this.zones.filter(z=>z.ticks>0);
    for (const e of this.enemies) {
      e.healthReveal=Math.max(0,(e.healthReveal||0)-dt);
      e.recoil=Math.max(0,(e.recoil||0)-dt);e.age += dt; e.flash = Math.max(0, e.flash - dt);
      e.warmup = Math.max(0, e.warmup - dt); if (e.warmup > 0) continue;
      if(e.burnTime>0&&!bossProtected(e)){e.burnTime=Math.max(0,e.burnTime-dt);e.hp-=e.burnPower*dt;}
      if(e.hp<=0)continue;
      e.slowTime=Math.max(0,(e.slowTime||0)-dt);
      const target = this.chapter.flowTarget(e, p, this.flow), d = Math.max(1, distance(e, target)), slow = e.slowTime>0?.5:1;
      const casting=updateLungElite(this,e,dt)||updateTide(this,e,dt)||updateSpleenCaster(this,e,dt)||updateHeartPulse(this,e,dt)||updateStoneElite(this,e,dt)||updateLiverElite(this,e,dt)||updateLiverBoss(this,e,dt)||updateLiverCaster(this,e,dt)||updateVineCaster(this,e,dt);
      if(!casting)this.chapter.moveActor(e, (target.x - e.x) / d * e.speed * slow * dt, (target.y - e.y) / d * e.speed * slow * dt, Math.min(e.radius, 14));
      for (let i = 0; i < swords.length; i++) {
        const blade=swords[i], key=blade.offhand?'offhand':i;
        if (distance(e,blade)<e.radius+15 && (e.hits[key]===undefined || this.time-e.hits[key]>.48) && this.chapter.clearPath(p,e)) {
          e.hits[key]=this.time;
          this.hit(e,blade.offhand?this.offhandStats.damage:this.mainAttackDamage(),blade.offhand);
        }
      }
      if (e.hp > 0 && !e.chargeCast && !(e.coughRecovery>0) && !(e.bossTransition>0) && distance(e, p) < e.radius + 10) this.hurt(e.damage,(e.name || ({cell:'病细胞',runner:'疾行病祟',tank:'重甲病祟',elite:'积祟'})[e.kind] || '病祟')+'近身攻击');
      if (this.phase === 'ended') break;
      if (e.kind === 'boss' && e.hp > 0 && this.chapter.id==='lung') {
        e.pulse -= dt;
        if (e.pulse <= 0) {
          if(distance(e,p)<420) this.emit('enemyWarning',{kind:'lungPulse',caster:'boss'});
          const radius=e.wards.find(ward=>ward.radius)?.radius??112;
          const warning=e.wards.find(ward=>ward.warning)?.warning;
          const life=warning===undefined?1.3:warning+MARK_AFTERGLOW;
          e.pulse=5;
          this.effects.push({type:'danger',x:e.x,y:e.y,radius,life,maxLife:life,fired:false,ownerId:e.id,color:'#dd8463'});
        }
      }
    }
    if (this.phase === 'ended') return;
    this.cleanDead(); if (this.phase === 'ended') return;
    const collected={xp:0,betel:0,smoke:0};
    for (const d of this.drops) {
      const dist = distance(d, p);
      if (dist < p.magnet && this.chapter.clearPath(d, p, 0)) { const v = Math.min(dist, dt * 340); d.x += (p.x - d.x) / Math.max(1, dist) * v; d.y += (p.y - d.y) / Math.max(1, dist) * v; }
      if (distance(d, p) < 17) {
        d.collected = true;this.emit('pickup',{kind:d.type});
        if (d.type === 'xp'){this.xp += d.value;collected.xp+=d.value;}
        if (d.type === 'betel'){const before=p.betel;p.betel=Math.min(9,p.betel+d.value);collected.betel+=p.betel-before;}
        if (d.type === 'smoke'){const before=p.smoke;p.smoke=Math.min(9,p.smoke+d.value);collected.smoke+=p.smoke-before;}
      }
    }
    if(collected.xp||collected.betel||collected.smoke){
      this.rewardPulse(p,'#98cdb0',22);
      const labels=[];if(collected.betel)labels.push('槟榔 +'+collected.betel);if(collected.smoke)labels.push('香烟 +'+collected.smoke);
      if(labels.length)this.numbers.push({x:p.x,y:p.y-30,text:labels.join(' · '),life:.9,color:'#e2d3aa'});
    }
    this.drops = this.drops.filter(d => !d.collected);
    // Bound loose loot to keep long runs from accumulating unbounded entities.
    if (this.drops.length > 250) {
      const looseXp = this.drops.filter(d => d.type === 'xp');
      if (looseXp.length > 1) { looseXp[1].value += looseXp[0].value; this.drops.splice(this.drops.indexOf(looseXp[0]), 1); }
    }
    for (const fx of this.effects) {
      if(fx.type==='danger' && fx.ownerId && !this.enemies.some(e=>e.id===fx.ownerId&&e.hp>0)){fx.life=0;continue;}
      fx.life -= dt;
      if (fx.type === 'danger' && fx.life <= MARK_AFTERGLOW && !fx.fired) { fx.fired = true; if (markContainsPlayer(this,fx)) this.hurt(fx.damage??22,({spore:'孢子落点',earthfall:'沉砾落石',cough:'积祟呛咳'})[fx.attack] || '肺魇震荡'); }
    }
    this.effects = this.effects.filter(e => e.life > 0);
    for (const n of this.numbers) { n.life -= dt; n.y -= dt * 28; }
    this.numbers = this.numbers.filter(n => n.life > 0);
    this.checkLevel();
    if (this.time >= this.chapter.TIMING.end) this.finish(false,false,'迷障蔓延，破境时限已到');
  }
}
