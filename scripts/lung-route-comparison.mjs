// 第十九批：肺境六武器正常规则固定种子探索模拟。
// 原则：真实 Game、空成长存档（无天赋/淬炼）、不设无敌、不改血量、不改敌人/时间/奖励。
// 唯一的"策略"是移动决策、技能施放时机与升级/药品选择，全部记录进原始结果。
import {CYCLE_STYLES} from '../src/cycle-styles.js';
import {Game, emptySave} from '../src/core.js';
import {seededRandom} from '../src/daily.js';
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const DT = 1 / 60;
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const hit = args.find(a => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const WEAPONS = (opt('weapons', 'sword,blade,spear,bow,whisk,dual')).split(',').map(s => s.trim()).filter(Boolean);
const SEEDS = (opt('seeds', 'qa-lung-1,qa-lung-2')).split(',').map(s => s.trim()).filter(Boolean);
const STYLE=opt('style','plain');
const CYCLE=Number(opt('cycle','1'));
const NEAR_DASH=opt('dash','off')==='near';
if(!CYCLE_STYLES.some(style=>style.id===STYLE) || !Number.isSafeInteger(CYCLE) || CYCLE<1 || CYCLE>1000001 || (CYCLE===1 && STYLE!=='plain')) throw new Error('Invalid cycle or style');
const CHAPTER = opt('chapter','lung');
const ORBIT = opt('orbit','legacy');
if (!['lung','liver','heart','spleen','kidney'].includes(CHAPTER)) throw new Error('Unknown chapter: '+CHAPTER);
if (!['legacy','track'].includes(ORBIT)) throw new Error('Unknown orbit policy: '+ORBIT);
const STEPS = Number(opt('steps', 30000));
const OUT = opt('out', 'reports/playtest-raw.json');
const CHECK_FIRST = opt('determinism', '1') === '1';

const CHOICE_ORDER = ['skill-rank-3', 'damage', 'skill-rank-0', 'health', 'guard', 'speed', 'skill', 'range', 'sword', 'skill-rank-1', 'mana', 'magnet', 'gown', 'permit', 'drip', 'skill-rank-2', 'bill'];
const WANT = {orbit: 40, cone: 120, line: 150, projectile: 200, sweep: 140};

function makeInput(g, state) {
  const p = g.player;
  const input = {};
  const boss = g.enemies.find(e => e.kind === 'boss' && e.hp > 0);
  const target = boss && Math.hypot(boss.x - p.x, boss.y - p.y) < 900 ? boss : g.nearest(900);
  const want = g.weapon.pattern === 'orbit' && ORBIT === 'track' ? p.range : (WANT[g.weapon.pattern] ?? 120);
  const low = p.hp < p.maxHp * 0.35;

  if (!target) {
    // 没有目标：朝最近的掉落走，顺便推动探索
    const drop = g.drops.find(d => d && Number.isFinite(d.x));
    if (drop) {
      input.right = drop.x - p.x > 6;
      input.left = p.x - drop.x > 6;
      input.down = drop.y - p.y > 6;
      input.up = p.y - drop.y > 6;
    }
    return input;
  }

  const d = Math.hypot(target.x - p.x, target.y - p.y) || 1;
  const dx = (target.x - p.x) / d;
  const dy = (target.y - p.y) / d;
  if (low || d < want * 0.7) {
    // 危险趋避：贴太近或残血时后退
    input.right = dx < -0.2;
    input.left = dx > 0.2;
    input.down = dy < -0.2;
    input.up = dy > 0.2;
  } else if (d > want * 1.15) {
    input.right = dx > 0.2;
    input.left = dx < -0.2;
    input.down = dy > 0.2;
    input.up = dy < -0.2;
  } else {
    // 保持距离绕圈
    input.right = dy * state.strafe > 0.2;
    input.left = dy * state.strafe < -0.2;
    input.down = -dx * state.strafe > 0.2;
    input.up = -dx * state.strafe < -0.2;
  }
  return input;
}

function runOne({weapon, seed}) {
  const save=emptySave();
  save.completedCycles=CYCLE-1;
  const g = new Game(save, seededRandom(`${seed}:${CHAPTER}`), {chapter:CHAPTER,weapon,style:STYLE});
  let recoveredByDash=0, dashCount=0, skillCasts=0;
  const state = {strafe: 1, still: 0, last: {x: g.player.x, y: g.player.y}};
  const route=opt('route','fight');
  const trial=g.landmarks.filter(l=>l.kind==='trial').sort((a,b)=>Math.hypot(a.x-g.player.x,a.y-g.player.y)-Math.hypot(b.x-g.player.x,b.y-g.player.y))[0];
  const path=g.chapter.createFlow(trial);
  const upgrades = [];
  const medicines = [];
  const damage = [];
  const anomalies = [];
  const push = (kind) => { if (anomalies.length < 12 && !anomalies.some(a => a.kind === kind)) anomalies.push({kind, at: Number(g.time.toFixed(2))}); };
  const totals = {events: 0, landed: 0, blockedByInvuln: 0, damage: 0, contact: 0, danger: 0, unknown: 0, byKind: {}};
  let lastEffective = null;
  let frame = 0;

  // 被动观测：包装 hurt 只为记录伤害来源上下文，调用原函数、参数不变。
  const originalHurt = g.hurt.bind(g);
  g.hurt = (amount, source) => {
    const before = g.player.hp;
    const contact = g.enemies
      .filter(e => e.hp > 0 && Math.hypot(e.x - g.player.x, e.y - g.player.y) < (e.radius ?? 10) + 10)
      .map(e => ({kind: e.kind, name: e.name, distance: Number(Math.hypot(e.x - g.player.x, e.y - g.player.y).toFixed(1)), damage: e.damage}));
    const danger = (g.effects || []).filter(f => f.type === 'danger' && Math.hypot((f.x ?? 0) - g.player.x, (f.y ?? 0) - g.player.y) < (f.radius ?? 0) + 8).length;
    const ctx = {
      at: Number(g.time.toFixed(2)),
      frame,
      amount,
      hpBefore: before,
      invuln: Number((g.player.invuln ?? 0).toFixed(3)),
      contact,
      danger,
      hazards: (g.hazards || []).length,
      bossCast: g.enemies.some(e => e.kind === 'boss' && (e.bossCast || e.sequence)) ? true : false,
    };
    const ret = originalHurt(amount, source);
    ctx.hpAfter = g.player.hp;
    ctx.landed = g.player.hp < before;
    ctx.killed = g.phase === 'ended';
    totals.events++;
    if (ctx.landed) {
      totals.landed++;
      totals.damage += before - g.player.hp;
      const src = contact.length ? 'contact' : danger ? 'danger' : 'unknown';
      totals[src]++;
      for (const c of contact) totals.byKind[c.kind] = (totals.byKind[c.kind] || 0) + 1;
      lastEffective = ctx;
    } else totals.blockedByInvuln++;
    if (damage.length < 120) damage.push(ctx);
    else { damage.shift(); damage.push(ctx); }
    return ret;
  };

  let maxEnemies = 0;
  let maxProjectiles = 0;
  let frames = 0;
  const started = Date.now();

  while (frames < STEPS && g.phase !== 'ended') {
    if (g.phase === 'upgrade') {
      const pick = CHOICE_ORDER.map(id => g.choices.find(c => c.id === id)).find(Boolean) || g.choices[0];
      if (pick) {
        upgrades.push({at: Number(g.time.toFixed(2)), level: g.level, id: pick.id, name: pick.name});
        g.choose(pick.id);
      }
      frames++;
      continue;
    }
    if (g.phase === 'medicine') {
      const id = g.player.hp > g.player.maxHp * 0.45 ? 'balanced' : 'safe';
      medicines.push({at: Number(g.time.toFixed(2)), hp: g.player.hp, id});
      g.chooseMedicine(id);
      frames++;
      continue;
    }
    if (g.phase !== 'playing') { frames++; continue; }

    let input = makeInput(g, state);
    if(route!=='fight' && g.time>=145 && g.time<270 && (!trial.completed || (route==='challenge' && !g.earlyChallengeAt))){
      const p=g.player, distance=Math.hypot(p.x-trial.x,p.y-trial.y);
      if(distance<trial.radius && g.nearbyLandmark()===trial && !trial.active)g.interact();
      if(distance>trial.radius*.65){
        const target=g.chapter.flowTarget({...p,radius:12},trial,path);
        input={right:target.x>p.x+2,left:target.x<p.x-2,down:target.y>p.y+2,up:target.y<p.y-2};
      }else if(input.right*(p.x>trial.x)+input.left*(p.x<trial.x)>0 && distance>trial.radius*.55)input={};
    }
    if (g.player.itemCd <= 0) {
      if (g.player.hp < g.player.maxHp * 0.45 && g.player.betel > 0) g.useItem('betel');
      else if (g.player.mp < g.player.maxMp * 0.3 && g.player.smoke > 0) g.useItem('smoke');
    }
    for (let slot = 0; slot < 4; slot++) {
      const def = g.skillDefinition(slot);
      if (def && g.player.mp >= def.cost && g.skillCooldown(slot) <= 0 && g.nearest(def.radius) && g.skill(slot)) skillCasts++;
    }
    frame++;
    if(NEAR_DASH && g.player.dashCd<=0 && g.nearest(90)) {
      const before=g.player.mp;
      if(g.dash()){dashCount++;recoveredByDash+=g.player.mp-before;}
    }
    g.update(DT, input);
    frames++;

    // 卡住就换绕行方向
    const p = g.player;
    if (Math.hypot(p.x - state.last.x, p.y - state.last.y) < 0.4) {
      state.still++;
      if (state.still > 30) { state.strafe *= -1; state.still = 0; }
    } else state.still = 0;
    state.last = {x: p.x, y: p.y};

    maxEnemies = Math.max(maxEnemies, g.enemies.length);
    maxProjectiles = Math.max(maxProjectiles, (g.projectiles || []).length);

    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.hp) || !Number.isFinite(p.mp)) push('non-finite-player');
    if (p.hp > p.maxHp + 1e-9) push('hp-over-max');
    if (p.hp < 0 || p.mp < 0) push('negative-resource');
    if (!g.chapter.canOccupy(p.x, p.y, 12)) push('player-off-floor');
    if (g.enemies.length > 145) push('enemy-cap');
  }

  const result = g.lastResult || null;
  let endReason = 'step-cap';
  if (g.phase === 'ended') {
    if (result?.win) endReason = 'victory';
    else if (result?.abandoned) endReason = 'abandoned';
    else if (g.time >= g.chapter.TIMING.end - 1e-6) endReason = 'timeout';
    else endReason = 'death';
  }

  const cause = endReason === 'death' && lastEffective
    ? (lastEffective.contact.length ? 'contact' : lastEffective.danger ? 'danger' : 'unknown')
    : null;

  return {
    weapon,
    seed,
    chapter: g.chapter.id,
    save: 'emptySave（无天赋/淬炼）',
    autoSkill: false,
    endReason,
    deathCause: cause,
    defeatCause: result?.defeatCause ?? null,
    route,trialDone:trial.completed,early:g.earlyChallengeAt??null,
    survivalSeconds: Number(g.time.toFixed(2)),
    frames,
    kills: g.kills,
    level: g.level,
    xp: g.xp,
    enemiesKilledBoss: g.bossesKilled,
    hp: Number(g.player.hp.toFixed(2)),
    maxHp: g.player.maxHp,
    mp: Number(g.player.mp.toFixed(2)),
    maxMp: g.player.maxMp,
    armor: g.player.armor,
    damageStat: Number(g.player.damage.toFixed(3)),
    secrets: g.secretsCompleted ?? null,
    explored: result?.explored ?? null,
    reward: result?.reward ?? null,
    cycle:CYCLE,style:g.style.id,dashCount,recoveredByDash,skillCasts,
    upgradeCount: upgrades.length,
    upgrades,
    medicineCount: medicines.length,
    medicines,
    damageEvents: totals.landed,
    damageAttempts: totals.events,
    damagedBlockedByInvuln: totals.blockedByInvuln,
    damageTotal: Number(totals.damage.toFixed(2)),
    damageBySource: {contact: totals.contact, danger: totals.danger, unknown: totals.unknown, byKind: totals.byKind},
    damageSamples: damage.slice(-20),
    lastDamage: lastEffective,
    maxEnemies,
    maxProjectiles,
    anomalies,
    elapsedMs: Date.now() - started,
  };
}

const plan = [];
for (const weapon of WEAPONS) for (const seed of SEEDS) plan.push({weapon, seed});
const runs = [];
for (const item of plan) runs.push(runOne(item));

let determinism = null;
if (CHECK_FIRST && plan.length) {
  const first = plan[0];
  const rerun = runOne(first);
  const base = runs[0];
  const keys = ['endReason', 'survivalSeconds', 'frames', 'kills', 'level', 'hp', 'mp', 'upgradeCount', 'medicineCount', 'damageEvents', 'maxEnemies'];
  const differing = keys.filter(k => base[k] !== rerun[k]);
  determinism = {key: `${first.weapon}:${first.seed}`, identical: differing.length === 0, differingFields: differing, firstEnd: base.endReason, rerunEnd: rerun.endReason};
}

const summary = {
  totalRuns: runs.length,
  weapons: WEAPONS,
  seeds: SEEDS,
  dt: DT,
  stepCap: STEPS,
  endReasons: runs.reduce((acc, r) => { acc[r.endReason] = (acc[r.endReason] || 0) + 1; return acc; }, {}),
  deaths: runs.filter(r => r.endReason === 'death').length,
  victories: runs.filter(r => r.endReason === 'victory').length,
  timeouts: runs.filter(r => r.endReason === 'timeout').length,
  anomalies: runs.reduce((s, r) => s + r.anomalies.length, 0),
  determinism,
  totalElapsedMs: runs.reduce((s, r) => s + r.elapsedMs, 0),
};

const payload = {
  meta: {
    chapter: CHAPTER,
    orbit: ORBIT,cycle:CYCLE,style:STYLE,nearDash:NEAR_DASH,
    batch: '正常规则章节模拟',
    generatedAt: new Date().toISOString(),
    generator: 'scripts/lung-route-comparison.mjs',
    node: process.version,
    platform: `${process.platform} ${process.arch}`,
    rules: '真实 Game.update；空成长存档；不设无敌、不改血量、不改敌人/时间/奖励；升级与药箱由策略选择并逐条记录',
    instrumentation: 'g.hurt 仅被动记录伤害上下文后调用原函数（参数与返回值不变）',
    policy: {
      movement: '按武器理想距离接近/后退/绕圈；残血(<35%)优先脱离；无目标时走向掉落；卡住 30 帧换绕行方向',
      skills: '四槽冷却好且灵力足够且射程内有敌时施放',
      items: '血量<45% 且持有槟榔时使用；灵力<30% 且持有香烟时使用',
      upgrades: CHOICE_ORDER,
      medicine: '血量>45% 选 balanced，否则 safe',
    },
  },
  summary,
  runs,
};

mkdirSync(dirname(OUT), {recursive: true});
writeFileSync(OUT, JSON.stringify(payload, null, 2), 'utf8');
const line = (r) => `  ${r.weapon.padEnd(5)} ${r.seed.padEnd(10)} ${r.endReason.padEnd(9)} t=${String(r.survivalSeconds).padStart(7)}s kills=${String(r.kills).padStart(4)} lvl=${String(r.level).padStart(2)} upg=${String(r.upgradeCount).padStart(2)} med=${r.medicineCount} hp=${r.hp}`;
console.log(`runs=${summary.totalRuns} deaths=${summary.deaths} victories=${summary.victories} timeouts=${summary.timeouts} anomalies=${summary.anomalies}`);
for (const r of runs) console.log(line(r));
if (determinism) console.log(`determinism=${determinism.identical ? 'identical' : 'DIFF:' + determinism.differingFields.join(',')}`);
console.log(`out=${OUT} elapsedMs=${summary.totalElapsedMs}`);
