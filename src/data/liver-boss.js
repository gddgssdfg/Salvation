// wb BossSpec integration copy; draft provenance retained.
export const LIVER_BOSS = {
  "schemaVersion": 1,
  "status": "draft_config",
  "chapterId": "liver",
  "bossId": "boss_liver_qingyan",
  "name": "肝积 · 青魇",
  "sourceDesign": "Salvation-wb-Chapter2/data/chapter2-proposal.json",
  "sourceCue": "Salvation-wb-LiverCombatCopy/data/combat-cues.json",
  "disclaimer": "最小实现配置草案。主项目当前未实现该 Boss；数值为建议，未做平衡验证。",
  "scope": {
    "implementedMoves": [
      "mv_boss_lance",
      "mv_boss_ring"
    ],
    "deferredMoves": [
      "mv_boss_barrage",
      "mv_boss_prison"
    ],
    "phase2Behavior": "二阶段只缩短交替冷却，不新增招式、不改变伤害与判定形状"
  },
  "units": {
    "distance": "像素",
    "time": "秒",
    "width": "full",
    "widthNote": "line 的 width 为全宽，接入 pointInAttack 时需除以 2"
  },
  "arena": {
    "id": "lm_boss_arena",
    "name": "肝积深庭",
    "x": 2200,
    "y": 800,
    "radius": 380
  },
  "stats": {
    "hp": 3200,
    "radius": 30,
    "contactDamage": 24,
    "speed": 42
  },
  "timingModel": {
    "telegraph": {
      "startAnchor": "move_start",
      "endAnchor": "move_start + telegraphSec"
    },
    "lock": {
      "anchor": "move_start",
      "offsetField": "lockAtSec",
      "note": "环爆不锁定玩家，lockAtSec 为 0"
    },
    "active": {
      "startAnchor": "telegraph_end",
      "endAnchor": "telegraph_end + activeSec"
    },
    "recovery": {
      "startAnchor": "active_end",
      "endAnchor": "active_end + recoverySec"
    },
    "cooldown": {
      "startAnchor": "active_end",
      "endAnchor": "active_end + cooldownSec * phaseCooldownScale"
    },
    "moveEnd": "max(recovery_end, cooldown_end)",
    "pause": "暂停时上述计时全部冻结",
    "death": "Boss 死亡时取消所有所属预警与判定"
  },
  "phases": [
    {
      "id": "ph_liver_1",
      "name": "蔓行",
      "hpFrom": 1,
      "hpTo": 0.5,
      "cooldownScale": 1,
      "selection": "alternate_preferred_fallback_ready",
      "moves": [
        "mv_boss_lance",
        "mv_boss_ring"
      ]
    },
    {
      "id": "ph_liver_2",
      "name": "木狱",
      "hpFrom": 0.5,
      "hpTo": 0,
      "cooldownScale": 0.7,
      "selection": "alternate_preferred_fallback_ready",
      "moves": [
        "mv_boss_lance",
        "mv_boss_ring"
      ]
    }
  ],
  "transition": {
    "atHpRatio": 0.5,
    "durationSec": 1.4,
    "invulnerableSec": 1.2,
    "cancelCurrentMove": true,
    "clearOwnedVines": true,
    "damageDuringTransition": false,
    "note": "切换期间不造成伤害；MVP 没有藤区，clearOwnedVines 为后续保留"
  },
  "moves": [
    {
      "id": "mv_boss_lance",
      "name": "枝蔓穿刺",
      "implemented": true,
      "shape": "line",
      "widthMode": "full",
      "width": 70,
      "range": 520,
      "lockMode": "player_position",
      "lockAtSec": 0.5,
      "telegraphSec": 1,
      "activeSec": 0.35,
      "recoverySec": 0.9,
      "cooldownSec": 6.5,
      "damage": 24,
      "movementDuringMove": "none",
      "wallRule": "被墙截断，不穿墙；墙后不产生判定",
      "pauseRule": "暂停冻结预警、锁定、攻击、恢复与冷却计时",
      "deathRule": "Boss 死亡立即取消预警与判定",
      "cueTelegraph": "主蔓抬起，准备贯穿一击",
      "cueDodge": "锁定后垂直移动，或冲向藤蔓末端"
    },
    {
      "id": "mv_boss_ring",
      "name": "环根爆发",
      "implemented": true,
      "shape": "ring",
      "range": 300,
      "minRange": 100,
      "innerMode": "safe",
      "centerMode": "cast_start_position",
      "centerNote": "圆心固定在施法开始位置，不随 Boss 或玩家移动",
      "lockMode": "none",
      "lockAtSec": 0,
      "telegraphSec": 1.1,
      "activeSec": 0.3,
      "recoverySec": 1,
      "cooldownSec": 8,
      "damage": 20,
      "contactIndependent": true,
      "movementDuringMove": "none",
      "wallRule": "环形判定按目标逐个截断，墙后不受伤害",
      "pauseRule": "暂停冻结预警、攻击、恢复与冷却计时；圆心保持施法开始位置",
      "deathRule": "Boss 死亡立即取消预警与判定",
      "cueTelegraph": "根系外扩，环形即将爆发",
      "cueDodge": "进内圈但别贴脸；或跑出300像素外圈"
    }
  ],
  "deferredMoves": [
    {
      "id": "mv_boss_barrage",
      "name": "万木归束",
      "implemented": false,
      "reason": "MVP 只做单线穿刺与环爆，四连刺保留到后续",
      "sourceValues": {
        "shape": "line",
        "range": 460,
        "width": 50,
        "telegraphSec": 0.55,
        "lockAtSec": 0.3,
        "activeSec": 0.18,
        "recoverySec": 0.5,
        "cooldownSec": 9.5,
        "damage": 14,
        "repeats": 4,
        "intervalSec": 0.45
      },
      "decidedRules": {
        "lockMode": "per_segment",
        "intervalAnchor": "previous_active_end",
        "recoveryTiming": "after_last_segment"
      }
    },
    {
      "id": "mv_boss_prison",
      "name": "蔓狱",
      "implemented": false,
      "reason": "MVP 不实现藤区，蔓狱保留到后续",
      "sourceValues": {
        "shape": "zone",
        "range": 75,
        "telegraphSec": 1,
        "lockAtSec": 0.4,
        "activeSec": 0.2,
        "recoverySec": 0.8,
        "cooldownSec": 12,
        "damage": 0,
        "patchCount": 5,
        "ringRadius": 250
      },
      "decidedRules": {
        "vineDamage": "走 hurt，遵守受击无敌",
        "vineStacking": "重叠不叠加伤害",
        "slowStacking": "重叠不叠加减速",
        "maxActivePatches": 6,
        "durationSec": 5,
        "tickDamage": 3
      }
    }
  ],
  "globalRules": {
    "pause": {
      "freeze": [
        "telegraph",
        "lock",
        "active",
        "recovery",
        "cooldown",
        "phaseTransition"
      ],
      "resume": "从剩余时间继续，不补算暂停期间的判定"
    },
    "death": {
      "cancel": [
        "telegraph",
        "active",
        "ownedVines"
      ],
      "note": "Boss 死亡后不再产生任何伤害或藤区"
    },
    "contact": {
      "independentOfMoves": true,
      "rangeNote": "接触判定约在 Boss 半径 30 加 10 像素内，与环爆内圈安全区互不抵消"
    },
    "vine": {
      "inMvp": false,
      "damageSource": "hurt",
      "respectsInvulnerability": true,
      "stacking": "none",
      "slowStacking": "none"
    }
  }
};
