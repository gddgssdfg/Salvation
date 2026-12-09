// 万木归束（四连刺）纯状态机 — v2 计时修订
//
// 与 v1 的唯一实质差别：**锁定不再是独立阶段**。
//   v1：预警 .55 → 锁定 .30（独立阶段）→ 攻击 .18，单段 1.03s + 间隔 .45 = 1.48s
//   v2：每段总预警 .55，`lockAt = .30` 是这段预警**内部**的偏移（.30 时冻结朝向，.55 时开攻击），
//       攻击 .18、攻击结束后间隔 .45，末段恢复 .5
//
// v2 时间轴（单段）：
//   0        → .30  预警跟踪目标
//   .30      → .55  已锁定（冻结朝向，仍属预警，不造成伤害）
//   .55      → .73  攻击窗口（唯一一次 hitWindow）
//   .73      → 1.18 间隔（末段改为恢复 .5，到 1.23 结束）
// 四段起点 0 / 1.18 / 2.36 / 3.54；命中 .55 / 1.73 / 2.91 / 4.09；总时长 4.77s
//
// 模块边界不变：不引用 Game / DOM / 计时器 / 随机数；不结算伤害；几何与伤害事件分离。

/** 默认参数：telegraph 是每段总预警，lockAt 是其中冻结朝向的时刻。 */
export const BARRAGE_SPEC = Object.freeze({
  segments: 4,
  telegraph: 0.55,
  lockAt: 0.30,
  active: 0.18,
  gap: 0.45,
  recovery: 0.50,
  length: 460,
  width: 50,
  damage: 14,
});

export const BARRAGE_STATES = Object.freeze([
  'telegraph', 'active', 'gap', 'recovery', 'done', 'cancelled',
]);

const EPS = 1e-9;
const MAX_STEPS = 10000;

const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);

function normalizeTiming(timing = {}) {
  if (timing && Object.prototype.hasOwnProperty.call(timing, 'lock')) {
    throw new RangeError(
      'v2 移除了 lock 阶段参数：锁定改为 telegraph 内的偏移，请改用 lockAt（单位秒，0 ≤ lockAt ≤ telegraph）',
    );
  }
  const spec = {...BARRAGE_SPEC, ...timing};
  if (!Number.isInteger(spec.segments) || spec.segments < 1 || spec.segments > 8) {
    throw new RangeError('segments 必须是 1..8 的整数');
  }
  for (const key of ['telegraph', 'active', 'gap', 'recovery', 'length', 'width']) {
    if (!isFiniteNumber(spec[key]) || spec[key] <= 0) {
      throw new RangeError(`${key} 必须是正有限数`);
    }
  }
  if (!isFiniteNumber(spec.lockAt) || spec.lockAt < 0 || spec.lockAt > spec.telegraph) {
    throw new RangeError('lockAt 必须满足 0 ≤ lockAt ≤ telegraph');
  }
  return Object.freeze({...spec});
}

function buildGeometry(origin, angle, length, width) {
  if (angle === null) return null;
  const halfWidth = width / 2;
  return {
    shape: 'line',
    x: origin.x,
    y: origin.y,
    angle,
    length,
    width,
    halfWidth,
    from: {x: origin.x, y: origin.y},
    to: {
      x: origin.x + Math.cos(angle) * length,
      y: origin.y + Math.sin(angle) * length,
    },
  };
}

export class Barrage {
  /**
   * @param {object} [options]
   * @param {number} [options.x=0] 施法者 / 射线段起点 x（本招不位移）
   * @param {number} [options.y=0]
   * @param {{x:number,y:number}} [options.target] 初始目标
   * @param {number} [options.angle=0] 无 target 时的初始朝向（弧度）
   * @param {object} [options.timing] 覆盖 BARRAGE_SPEC 的任意字段
   */
  constructor({x = 0, y = 0, target = null, angle = 0, timing = {}} = {}) {
    this.spec = normalizeTiming(timing);
    this.origin = {x, y};
    this.target = target && isFiniteNumber(target.x) && isFiniteNumber(target.y)
      ? {x: target.x, y: target.y}
      : null;
    this.baseAngle = isFiniteNumber(angle) ? angle : 0;

    this.state = 'telegraph';
    this.segment = 0;
    this.elapsed = 0;
    this.locked = false;
    this.lockedAngle = null;
    this.hitWindows = 0;
    this.cancelledReason = null;
    this.queue = [{type: 'segmentStart', segment: 0, at: 0}];
  }

  /** 每段时长：非末段含间隔，末段含恢复。 */
  get segmentSpan() {
    const {telegraph, active, gap, recovery, segments} = this.spec;
    return [...Array(segments)].map((_, index) => (
      telegraph + active + (index === segments - 1 ? recovery : gap)
    ));
  }

  /** 总时长（秒）：默认 4.77。 */
  get totalDuration() {
    return this.segmentSpan.reduce((sum, value) => sum + value, 0);
  }

  /** 每段时间轴；`lockAt` 是段内绝对时刻，`telegraphEnd` 才是命中窗口。 */
  segmentTimeline() {
    const {telegraph, lockAt, active} = this.spec;
    const spans = this.segmentSpan;
    let start = 0;
    return spans.map((span, index) => {
      const entry = {
        segment: index,
        start,
        lockAt: start + lockAt,
        telegraphEnd: start + telegraph,
        activeStart: start + telegraph,
        activeEnd: start + telegraph + active,
        end: start + span,
      };
      start += span;
      return entry;
    });
  }

  /** 预警期实时跟踪；到 lockAt 后冻结。 */
  _trackingAngle() {
    if (this.target) {
      return Math.atan2(this.target.y - this.origin.y, this.target.x - this.origin.x);
    }
    return this.baseAngle;
  }

  /** 当前预览几何；间隔 / 恢复 / 结束 / 取消时为 null。 */
  geometry() {
    if (!['telegraph', 'active'].includes(this.state)) return null;
    const angle = this.state === 'active' || this.locked ? this.lockedAngle : this._trackingAngle();
    return buildGeometry(this.origin, angle, this.spec.length, this.spec.width);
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
   * @param {number} dt 秒；非有限值或负数按 0 处理
   * @param {object} [input]
   * @param {{x:number,y:number}} [input.target] 目标位置（仅在未锁定时影响朝向）
   * @param {boolean} [input.paused=false]
   * @param {boolean} [input.casterAlive=true]
   * @param {boolean|string} [input.cancel=false]
   */
  update(dt, {target = null, paused = false, casterAlive = true, cancel = false} = {}) {
    // 构造时排队的事件先交付，保证事件顺序与时间一致
    const events = this._drain([]);

    if (target && isFiniteNumber(target.x) && isFiniteNumber(target.y)) {
      this.target = {x: target.x, y: target.y};
    }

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
      if (until > EPS && remaining < until - EPS) {
        this.elapsed += remaining;
        remaining = 0;
        break;
      }
      this.elapsed = Math.max(this.elapsed, boundary);
      remaining = Math.max(0, remaining - Math.max(0, until));
      this._cross(boundary, events);
    }
    if (remaining > EPS && this.state !== 'done' && this.state !== 'cancelled') {
      this.elapsed += remaining;
    }
    return this._snapshot(events);
  }

  _nextBoundaryAt() {
    const {telegraph, lockAt, active, gap, recovery} = this.spec;
    const start = this._segmentStart(this.segment);
    switch (this.state) {
      case 'telegraph': return this.locked ? start + telegraph : start + lockAt;
      case 'active': return start + telegraph + active;
      case 'gap': return start + telegraph + active + gap;
      case 'recovery': return start + telegraph + active + recovery;
      default: return this.elapsed;
    }
  }

  _segmentStart(index) {
    const spans = this.segmentSpan;
    let sum = 0;
    for (let i = 0; i < index; i++) sum += spans[i];
    return sum;
  }

  _cross(at, events) {
    const {telegraph, segments, length, width} = this.spec;
    const start = this._segmentStart(this.segment);
    switch (this.state) {
      case 'telegraph': {
        if (!this.locked) {
          this.locked = true;
          this.lockedAngle = this._trackingAngle();
          events.push({type: 'lock', segment: this.segment, angle: this.lockedAngle, at});
          // lockAt === telegraph 时锁定与命中落在同一时刻，继续走下面的命中分支
          if (at < start + telegraph - EPS) break;
        }
        this.state = 'active';
        this.hitWindows += 1;
        events.push({
          type: 'hitWindow',
          segment: this.segment,
          at: start + telegraph,
          geometry: buildGeometry(this.origin, this.lockedAngle, length, width),
        });
        break;
      }
      case 'active': {
        this.state = this.segment >= segments - 1 ? 'recovery' : 'gap';
        break;
      }
      case 'gap': {
        this.segment += 1;
        this.state = 'telegraph';
        this.locked = false;
        this.lockedAngle = null;
        events.push({type: 'segmentStart', segment: this.segment, at});
        break;
      }
      case 'recovery': {
        this.state = 'done';
        events.push({type: 'complete', at, segments: this.segment + 1});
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
    const angle = this.state === 'telegraph'
      ? (this.locked ? this.lockedAngle : this._trackingAngle())
      : (this.lockedAngle ?? null);
    return {
      state: this.state,
      segment: this.segment,
      elapsed: this.elapsed,
      angle,
      locked: this.locked,
      geometry: this.geometry(),
      events,
      hitWindows: this.hitWindows,
      finished: this.state === 'done' || this.state === 'cancelled',
      cancelledReason: this.cancelledReason,
    };
  }
}

/** 便捷构造。 */
export function createBarrage(options) {
  return new Barrage(options);
}

/**
 * 纯几何判定：点是否落在射线段内。
 * - 前方：`0 ≤ along ≤ length + radius`
 * - 侧向：`|across| ≤ width/2 + radius`
 * - **射线后方（along < 0）一律不算命中**，半径容差也不向后延伸。
 * 仅供集成方参考；是否结算伤害仍由调用方决定。
 */
export function insideBarrage(geometry, point, radius = 0) {
  if (!geometry || !point) return false;
  const dx = point.x - geometry.x;
  const dy = point.y - geometry.y;
  const cos = Math.cos(geometry.angle);
  const sin = Math.sin(geometry.angle);
  const along = dx * cos + dy * sin;
  const across = Math.abs(-dx * sin + dy * cos);
  return along >= 0
    && along <= geometry.length + radius
    && across <= geometry.halfWidth + radius;
}
