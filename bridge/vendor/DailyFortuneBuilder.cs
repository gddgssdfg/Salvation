using System.Text;

namespace BaziCore;

/// <summary>每日运势（两个形态：<see cref="Short"/> 一句话，<see cref="Full"/> 多段落）。</summary>
public sealed record DailyFortune
{
    public string Short { get; init; } = "";
    public string Full { get; init; } = "";
}

/// <summary>
/// 每日运势本地拼装器：四段（能量基调 / 宜忌 / 五行建议 / 方位）。
/// <para><b>纯本地规则，不调用任何 AI</b>；无 IO、无网络。</para>
/// </summary>
public static class DailyFortuneBuilder
{
    /// <summary>最近一次 <see cref="SelfCheck"/> 的结果（"OK" 或 "FAIL: ..."）。</summary>
    public static string LastSelfTest { get; private set; } = "未运行";

    /// <summary>便捷入口：一次算完命盘 + 当日黄历并拼装运势。</summary>
    public static DailyFortune Build(BaziProfile profile, DateTime date)
    {
        var chart = BaziEngine.ComputeProfile(profile);
        var today = BaziEngine.ComputeToday(date);
        return Build(profile, chart, today);
    }

    /// <summary>拼装当日运势。<paramref name="userChart"/> 为用户命盘（复用 <see cref="BaziEngine.ComputeProfile"/>）。</summary>
    public static DailyFortune Build(BaziProfile profile, BaziChart userChart, BaziToday today)
    {
        var userElement = BaziEngine.ElementOfGan(userChart.DayMaster);
        var todayElement = today.DayWuXing;
        var kind = Relation(todayElement, userElement);

        var theme = ThemeSentence(kind, todayElement, userElement);
        var yi = Pick(today.Yi, 3);
        var ji = Pick(today.Ji, 3);
        var advice = ElementAdvice(userElement);
        var direction = Direction(today);

        var yiText = yi.Count > 0 ? string.Join("、", yi) : "诸事平常";
        var jiText = ji.Count > 0 ? string.Join("、", ji) : "无明显禁忌";

        // Short（一句话）把宜/忌各自整体成句，穷尽 Pick 出的全部 2–3 条。
        var yiPart = yi.Count > 0 ? $"宜{string.Join("、", yi)}" : "诸事平常";
        var jiPart = ji.Count > 0 ? $"忌{string.Join("、", ji)}" : "无忌";
        var shortText = $"{today.DayPillar}日：{theme}。{yiPart}，{jiPart}。";

        var full = new StringBuilder();
        full.AppendLine($"【{today.DateText} 今日运势】");
        if (!string.IsNullOrEmpty(today.JieQi)) full.AppendLine($"节气：{today.JieQi}");
        full.AppendLine($"① 能量基调：{theme}。");
        full.AppendLine($"② 宜：{yiText}");
        full.AppendLine($"　 忌：{jiText}");
        full.AppendLine($"③ 建议：{advice}。");
        full.AppendLine($"④ 方位：{direction}。");
        if (today.JiShen.Length > 0)
            full.AppendLine($"吉神宜趋：{JoinFiltered(today.JiShen, 4)}");

        return new DailyFortune { Short = shortText, Full = full.ToString().TrimEnd() };
    }

    // ---- 第一段：能量基调（今日五行 与 用户日主 的生克） ----

    /// <summary>今日五行 对 用户日主 的关系：同气 / 生(得助) / 泄(付出) / 克(受压) / 耗(主动)。</summary>
    public static string Relation(string todayElement, string userElement)
    {
        if (string.IsNullOrEmpty(todayElement) || string.IsNullOrEmpty(userElement)) return "平";
        if (todayElement == userElement) return "同气";
        if (Generates(todayElement, userElement)) return "生";
        if (Generates(userElement, todayElement)) return "泄";
        if (Overcomes(todayElement, userElement)) return "克";
        if (Overcomes(userElement, todayElement)) return "耗";
        return "平";
    }

    private static string ThemeSentence(string kind, string todayEl, string userEl) => kind switch
    {
        "同气" => $"今日{todayEl}气与你的{userEl}日主同气，气场相合，可稳中求进",
        "生"   => $"今日{todayEl}旺，生助你的{userEl}日主，是顺势得助的一天",
        "泄"   => $"今日{todayEl}当令，你的{userEl}日主需付出，量力而行",
        "克"   => $"今日{todayEl}旺，与你{userEl}日主相克，需谨慎应对",
        "耗"   => $"今日{todayEl}当前，你的{userEl}日主克之有余，适合主动出击",
        _      => $"今日{todayEl}气平和，顺其自然即可",
    };

    /// <summary>五行相生：木→火→土→金→水→木。</summary>
    private static bool Generates(string a, string b) => (a, b) switch
    {
        ("木", "火") or ("火", "土") or ("土", "金") or ("金", "水") or ("水", "木") => true,
        _ => false,
    };

    /// <summary>五行相克：木克土 / 土克水 / 水克火 / 火克金 / 金克木。</summary>
    private static bool Overcomes(string a, string b) => (a, b) switch
    {
        ("木", "土") or ("土", "水") or ("水", "火") or ("火", "金") or ("金", "木") => true,
        _ => false,
    };

    // ---- 第三段：按日主五行的建议 ----

    private static string ElementAdvice(string element) => element switch
    {
        "木" => "宜舒展身心、多走动接触绿意，忌憋闷急躁",
        "火" => "宜热情社交、把握机会，忌熬夜与情绪上头",
        "土" => "宜踏实推进既定计划，忌思虑过度钻牛角尖",
        "金" => "宜整理归纳、做决断，忌太刚硬与人硬碰",
        "水" => "宜灵活变通、多听少说，忌优柔寡断",
        _    => "顺其自然，保持平常心",
    };

    // ---- 第四段：方位提醒 ----

    private static string Direction(BaziToday t)
    {
        var parts = new List<string>();
        if (!string.IsNullOrEmpty(t.XiPositionDesc))
            parts.Add($"喜神在{t.XiPositionDesc}{(string.IsNullOrEmpty(t.XiPosition) ? "" : $"（{t.XiPosition}）")}");
        if (!string.IsNullOrEmpty(t.CaiPositionDesc))
            parts.Add($"财神在{t.CaiPositionDesc}");
        var main = parts.Count > 0 ? string.Join("，", parts) : "方位平平";

        var chong = string.IsNullOrEmpty(t.ChongDesc) ? "" : $"，今日冲{t.ChongDesc}";
        var sha = string.IsNullOrEmpty(t.Sha) ? "" : $"，煞{t.Sha}";
        return main + chong + sha;
    }

    // ---- 工具 ----

    private static List<string> Pick(string[] items, int n)
        => items is null
            ? []
            : items.Where(x => !string.IsNullOrWhiteSpace(x) && x != "无").Take(n).ToList();

    private static string JoinFiltered(string[] items, int n)
    {
        var picked = Pick(items, n);
        return picked.Count > 0 ? string.Join("、", picked) : "";
    }

    // ---- 自检（纯函数，无生产副作用） ----

    /// <summary>
    /// 自检：五行生克 5 例 + 一次 Build 冒烟（固定日期，不依赖系统时间）。
    /// 结果写入 <see cref="LastSelfTest"/>。
    /// </summary>
    public static string SelfCheck()
    {
        var failures = new List<string>();

        Check("同气", "同气", Relation("木", "木"), failures);
        Check("今日生你", "生", Relation("木", "火"), failures);
        Check("你生今日", "泄", Relation("火", "木"), failures);
        Check("今日克你", "克", Relation("木", "土"), failures);
        Check("你克今日", "耗", Relation("木", "金"), failures);

        try
        {
            var profile = new BaziProfile { Year = 1981, Month = 1, Day = 29, Hour = 23, Minute = 37, Gender = 0 };
            var fortune = Build(profile, new DateTime(2024, 6, 15));

            if (string.IsNullOrWhiteSpace(fortune.Short)) failures.Add("Build.Short 为空");
            if (string.IsNullOrWhiteSpace(fortune.Full)) failures.Add("Build.Full 为空");
            if (!fortune.Short.Contains("宜")) failures.Add("Short 缺「宜」");
            if (!fortune.Short.Contains("忌")) failures.Add("Short 缺「忌」");
            if (!fortune.Full.Contains("宜")) failures.Add("Full 缺「宜」");
            if (!fortune.Full.Contains("忌")) failures.Add("Full 缺「忌」");
            if (!fortune.Full.Contains("方位")) failures.Add("Full 缺「方位」");
        }
        catch (Exception ex)
        {
            failures.Add($"Build 抛异常 {ex.GetType().Name}: {ex.Message}");
        }

        LastSelfTest = failures.Count == 0 ? "OK" : "FAIL: " + string.Join("; ", failures);
        return LastSelfTest;
    }

    private static void Check(string name, string expected, string actual, List<string> failures)
    {
        if (!string.Equals(expected, actual, StringComparison.Ordinal))
            failures.Add($"{name} 期望 {expected} 实际 {actual}");
    }
}
