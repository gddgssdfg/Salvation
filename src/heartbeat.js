// 心境首领节律：三次同心环脉冲（纯状态机）
//
// 设计约束（第十六批任务书）：
// - 纯 JS 模块：不引用 Game / DOM / 计时器 / 随机数，不读写任何外部状态。
// - 由调用方每帧传入 dt、是否暂停、施法者是否存活；返回预警几何与一次性伤害事件。
// - 圆心在起手瞬间固定，环不追踪玩家；几何与伤害事件分离，伤害由调用方结算。
// - 三次同心环：半径 100 / 180 / 260，环带全宽 40；单次提示伤害 12。
//
// 时间轴（单次脉冲）：
//   预警 telegraph 1.0s → 攻击 active 0.2s
//   脉冲间隔 gap 0.6s（第 1、2 次之后），末次之后接恢复 recovery 1.0s
// 总时长 = 3 × 1.2 + 2 × 0.6 + 1.0 = 5.8s

/** 默认参数（任务书给定值；damage 只是提示值，模块不结算伤害）。 */
export const HEARTBEAT_SPEC = Object.freeze({
  rings: Object.freeze([100, 180, 260]),
  width: 40,
  telegraph: 1.0,
  active: 0.2,
  gap: 0.6,
  recovery: 1.0,
  damage: 12,
});

export const HEARTBEAT_STATES = Object.freeze([
  'telegraph', 'active', 'gap', 'recovery', 'done', 'cancelled',
]);

const EPS = 1e-9;
const MAX_STEPS = 10000;

const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);

function normalizeRadii(rings) {
  if (rings === undefined) return HEARTBEAT_SPEC.rings;
  if (!Array.isArray(rings) || rings.length < 1 || rings.length > 8) {
    throw new RangeError('rings 必须是 1..8 个半径的数组');
  }
  const normalized = rings.slice();
  for (const radius of normalized) {
    if (!isFiniteNumber(radius) || radius <= 0) {
      throw new RangeError('rings 的每个半径都必须是正有限数');
    }
  }
  return Object.freeze(normalized);
}

function normalizeTiming(timing = {}) {
  const spec = {...HEARTBEAT_SPEC, ...timing, rings: normalizeRadii(timing.rings ?? HEARTBEAT_SPEC.rings)};
  for (const key of ['width', 'telegraph', 'active', 'gap', 'recovery']) {
    if (!isFiniteNumber(spec[key]) || spec[key] <= 0) {
      throw new RangeError(`${key} 必须是正有限数`);
    }
  }
  if (!isFiniteNumber(spec.damage) || spec.damage <= 0) {
    throw new RangeError('damage 必须是正有限数');
  }
  return Object.freeze({...spec});
}

/** 环带几何：内半径 = 半径 − 半宽，外半径 = 半径 + 半宽。 */
function buildRing(center, radius, width) {
  const half = width / 2;
  return {
    shape: 'ring',
    x: center.x,
    y: center.y,
    radius,
    width,
    halfWidth: half,
    innerRadius: radius - half,
    outerRadius: radius + half,
  };
}

export class Heartbeat {
  /**
   * @param {object} [options]
   * @param {number} [options.x=0] 施法者 / 圆心 x（起手固定）
   * @param {number} [options.y=0] 圆心 y
   * @param {number[]} [options.rings] 半径序列，默认 [100, 180, 260]
   * @param {object} [options.timing] 覆盖 HEARTBEAT_SPEC 的任意字段
   */
  constructor({x = 0, y = 0, rings, timing = {}} = {}) {
    this.spec = normalizeTiming(rings === undefined ? timing : {...timing, rings});
    this.center = {x, y};
    this.state = 'telegraph';
    this.pulse = 0;
    this.elapsed = 0;
    this.hitWindows = 0;
    this.cancelledReason = null;
    this.queue = [{type: 'pulseStart', pulse: 0, radius: this.spec.rings[0], at: 0}];
  }

  /** 脉冲次数。 */
  get pulses() {
    return this.spec.rings.length;
  }

  /** 单次脉冲总时长（预警 + 攻击）。 */
  get pulseSpan() {
    return this.spec.telegraph + this.spec.active;
  }

  /** 总时长（秒）：末次脉冲 + 恢复，其余脉冲后接间隔。 */
  get totalDuration() {
    const {gap, recovery} = this.spec;
    return this.pulses * this.pulseSpan + (this.pulses - 1) * gap + recovery;
  }

  /** 每次脉冲的时间轴，便于集成方画预警条或复盘。 */
  timeline() {
    const {telegraph, active, gap, recovery} = this.spec;
    const spans = this._spans();
    let start = 0;
    return spans.map((span, index) => {
      const entry = {
        pulse: index,
        radius: this.spec.rings[index],
        start,
        telegraphEnd: start + telegraph,
        activeStart: start + telegraph,
        activeEnd: start + telegraph + active,
        end: start + span,
        gapAfter: index < this.pulses - 1 ? gap : 0,
        recoveryAfter: index === this.pulses - 1 ? recovery : 0,
      };
      start += span;
      return entry;
    });
  }

  _spans() {
    const {telegraph, active, gap, recovery} = this.spec;
    return this.spec.rings.map((_, index) => (
      telegraph + active + (index === this.pulses - 1 ? recovery : gap)
    ));
  }

  /** 当前预警几何；间隔 / 恢复 / 结束 / 取消时为 null。 */
  geometry() {
    if (!['telegraph', 'active'].includes(this.state)) return null;
    return buildRing(this.center, this.spec.rings[this.pulse], this.spec.width);
  }

  /** 显式取消（阶段变更、首领死亡、切场景等由调用方判断）。 */
  cancel(reason = 'cancelled') {
    const events = this._drain([]);
    if (this.state === 'done' || this.state === 'cancelled') return this._snapshot(events);
    this.state = 'cancelled';
    this.cancelledReason = reason;
    events.push({type: 'cancelled', reason, at: this.elapsed});
    return this._snapshot(events);
  }

  /**
   * 推进一帧。
   * @param {number} dt 距上一帧的秒数；非有限值或负数按 0 处理
   * @param {object} [input]
   * @param {boolean} [input.paused=false] 暂停时冻结全部计时，不产生新事件
   * @param {boolean} [input.casterAlive=true] 施法者死亡时立即取消
   * @param {boolean|string} [input.cancel=false] 显式取消（true 或原因字符串）
   */
  update(dt, {paused = false, casterAlive = true, cancel = false} = {}) {
    // 构造时排队的事件先交付，保证事件顺序与时间一致
    const events = this._drain([]);

    if (this.state === 'done' || this.state === 'cancelled') {
      return this._snapshot(events);
    }
    if (cancel || casterAlive === false) {
      return this.cancel(cancel ? (typeof cancel === 'string' ? cancel : 'cancelled') : 'caster-dead');
    }
    if (paused) {
      return this._snapshot(events);
    }

    let remaining = isFiniteNumber(dt) && dt > 0 ? dt : 0;
    let guard = 0;
    while (remaining > EPS && guard++ < MAX_STEPS) {
      if (this.state === 'done' || this.state === 'cancelled') break;
      const boundary = this._nextBoundaryAt();
      const until = boundary - this.elapsed;
      if (remaining < until - EPS) {
        this.elapsed += remaining;
        remaining = 0;
        break;
      }
      this.elapsed = boundary;
      remaining = Math.max(0, remaining - until);
      this._cross(boundary, events);
    }
    if (remaining > EPS && this.state !== 'done' && this.state !== 'cancelled') {
      // 仅在异常输入（步数打满）时兜底，避免死循环
      this.elapsed += remaining;
    }
    return this._snapshot(events);
  }

  _nextBoundaryAt() {
    const {telegraph, active, gap, recovery} = this.spec;
    const start = this._pulseStart(this.pulse);
    switch (this.state) {
      case 'telegraph': return start + telegraph;
      case 'active': return start + telegraph + active;
      case 'gap': return start + telegraph + active + gap;
      case 'recovery': return start + telegraph + active + recovery;
      default: return this.elapsed;
    }
  }

  _pulseStart(index) {
    const spans = this._spans();
    let sum = 0;
    for (let i = 0; i < index; i++) sum += spans[i];
    return sum;
  }

  _cross(at, events) {
    const last = this.pulses - 1;
    switch (this.state) {
      case 'telegraph': {
        this.state = 'active';
        this.hitWindows += 1;
        events.push({
          type: 'hitWindow',
          pulse: this.pulse,
          radius: this.spec.rings[this.pulse],
          at,
          geometry: buildRing(this.center, this.spec.rings[this.pulse], this.spec.width),
        });
        break;
      }
      case 'active': {
        this.state = this.pulse >= last ? 'recovery' : 'gap';
        break;
      }
      case 'gap': {
        this.pulse += 1;
        this.state = 'telegraph';
        events.push({
          type: 'pulseStart',
          pulse: this.pulse,
          radius: this.spec.rings[this.pulse],
          at,
        });
        break;
      }
      case 'recovery': {
        this.state = 'done';
        events.push({type: 'complete', at, pulses: this.pulses});
        break;
      }
      default: break;
    }
  }

  _drain(events) {
    if (this.queue.length) {
      events.push(...this.queue);
      this.queue = [];
    }
    return events;
  }

  _snapshot(events) {
    return {
      state: this.state,
      pulse: this.pulse,
      radius: this.spec.rings[this.pulse],
      elapsed: this.elapsed,
      geometry: this.geometry(),
      events,
      warningRemaining: this.state === 'telegraph' ? Math.max(0, this._nextBoundaryAt() - this.elapsed) : 0,
      hitWindows: this.hitWindows,
      finished: this.state === 'done' || this.state === 'cancelled',
      cancelledReason: this.cancelledReason,
    };
  }
}

/** 便捷构造。 */
export function createHeartbeat(options) {
  return new Heartbeat(options);
}

/**
 * 纯几何判定：点是否落在环带内（内半径 − radius ≤ 距离 ≤ 外半径 + radius）。
 * 仅供集成方参考；是否结算伤害仍由调用方决定。
 */
export function insideRing(geometry, point, radius = 0) {
  if (!geometry || !point) return false;
  const distance = Math.hypot(point.x - geometry.x, point.y - geometry.y);
  return distance >= geometry.innerRadius - radius
    && distance <= geometry.outerRadius + radius;
}
