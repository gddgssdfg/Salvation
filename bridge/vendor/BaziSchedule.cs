namespace BaziCore;

/// <summary>
/// 每日播报的时刻计算（纯函数，无定时器、无 IO）。
/// <para>调用方自己拿 Timer / 协程 / 任务调度去驱动，本库不持有任何资源。</para>
/// <para><b>为什么给绝对值而不是「每分钟轮询比字符串」</b>：轮询模型只要目标那一分钟进程挂起、
/// 休眠恢复、时钟跳变或主循环卡顿，就整天漏播；算出绝对时刻交给一次性定时器，恢复调度时能补触发。</para>
/// </summary>
public static class BaziSchedule
{
    /// <summary>解析 "HH:mm"；非法（含越界、空串）返回 false，绝不抛异常。</summary>
    public static bool TryParseHhMm(string? text, out int hour, out int minute)
    {
        hour = 0;
        minute = 0;
        if (string.IsNullOrWhiteSpace(text)) return false;
        var parts = text.Trim().Split(':', StringSplitOptions.TrimEntries);
        return parts.Length == 2
            && int.TryParse(parts[0], out hour)
            && int.TryParse(parts[1], out minute)
            && hour is >= 0 and <= 23
            && minute is >= 0 and <= 59;
    }

    /// <summary>
    /// 计算 <paramref name="now"/> 之后<b>严格更晚</b>的下一次 HH:mm 绝对时刻。
    /// <para>当天时刻已过（或恰为此刻）→ 顺延到次日同刻；用 <see cref="DateTime.AddDays"/> 进位，
    /// 跨月 / 跨年自动处理。中国不实行夏令时，无需处理 DST。</para>
    /// </summary>
    public static DateTime NextBroadcastTime(DateTime now, int hour, int minute)
    {
        var todaySlot = new DateTime(now.Year, now.Month, now.Day, hour, minute, 0);
        return todaySlot > now ? todaySlot : todaySlot.AddDays(1);
    }

    /// <summary>便捷重载：直接传 "HH:mm" 字符串。格式非法时返回 null。</summary>
    public static DateTime? NextBroadcastTime(DateTime now, string? hhmm)
        => TryParseHhMm(hhmm, out var h, out var m) ? NextBroadcastTime(now, h, m) : null;

    /// <summary>距下一次播报还有多久（格式非法时返回 null）。</summary>
    public static TimeSpan? TimeUntilNext(DateTime now, string? hhmm)
        => NextBroadcastTime(now, hhmm) is { } next ? next - now : null;
}
