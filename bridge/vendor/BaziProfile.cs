using System.Text.Json;
using System.Text.Json.Serialization;

namespace BaziCore;

/// <summary>
/// 命理档案：出生信息 + 播报设置。
/// <para>纯 POCO，不依赖任何宿主框架。序列化走 <b>源生成</b> JsonTypeInfo（<see cref="BaziJsonContext"/>），
/// 兼容 trimming / AOT，也比反射路径快。</para>
/// <para>性别约定与 lunar-csharp 的 <c>GetYun(gender, sect)</c> 一致：<c>0 = 女，1 = 男</c>。</para>
/// </summary>
public sealed class BaziProfile
{
    /// <summary>出生年（公历或农历，取决于 <see cref="IsLunar"/>）；未填为 0。</summary>
    public int Year { get; set; }

    /// <summary>出生月 1-12；未填为 0。</summary>
    public int Month { get; set; }

    /// <summary>出生日 1-31；未填为 0。</summary>
    public int Day { get; set; }

    /// <summary>出生「时」0-23；未填为 null（不计时柱）。</summary>
    public int? Hour { get; set; }

    /// <summary>出生「分」0-59；未填为 null。</summary>
    public int? Minute { get; set; }

    /// <summary>true = 农历录入，false = 公历录入（默认）。</summary>
    public bool IsLunar { get; set; }

    /// <summary>农历闰月（仅 <see cref="IsLunar"/> 为 true 时有意义）。</summary>
    public bool LeapMonth { get; set; }

    /// <summary>性别：0 = 女，1 = 男。</summary>
    public int Gender { get; set; } = 1;

    /// <summary>是否开启每日定时播报。</summary>
    public bool DailyBroadcastEnabled { get; set; }

    /// <summary>播报时刻，格式 "HH:mm"（默认 08:00）。</summary>
    public string BroadcastTime { get; set; } = "08:00";

    /// <summary>是否已录入完整出生日期。</summary>
    [JsonIgnore]
    public bool HasBirth => Year > 0 && Month > 0 && Day > 0;

    /// <summary>是否已录入出生时间（时柱需要）。</summary>
    [JsonIgnore]
    public bool HasTime => HasBirth && Hour is not null;

    /// <summary>
    /// 校验档案能否用于排盘。返回错误列表，空列表表示通过。
    /// <para>只做<em>范围</em>校验（不含阴历月大小 / 闰月是否真实存在 —— 那部分交给 lunar，
    /// 非法农历日期会在计算时由 lunar 抛错，调用侧可 try/catch 后提示用户）。</para>
    /// </summary>
    public IReadOnlyList<string> Validate()
    {
        var errors = new List<string>();

        if (!HasBirth)
        {
            errors.Add("出生年月日未填完整");
            return errors;
        }

        if (Year is < 1900 or > 2100) errors.Add("年份需在 1900-2100 之间");
        if (Month is < 1 or > 12) errors.Add("月份需在 1-12 之间");
        if (Day is < 1 or > 31) errors.Add("日期需在 1-31 之间");

        if (Hour is not null && (Hour < 0 || Hour > 23)) errors.Add("小时需在 0-23 之间");
        if (Minute is not null && (Minute < 0 || Minute > 59)) errors.Add("分钟需在 0-59 之间");
        if (Minute is not null && Hour is null) errors.Add("填了分钟就必须同时填小时");

        // 公历还需校验当月天数（2 月 30 日这种）。农历的月大月小、闰月真伪交给 lunar 判。
        if (!IsLunar && Year is >= 1 and <= 9999 && Month is >= 1 and <= 12 && Day >= 1
            && Day > DateTime.DaysInMonth(Year, Month))
        {
            errors.Add($"{Year} 年 {Month} 月没有 {Day} 日");
        }

        if (Gender is not (0 or 1)) errors.Add("性别只能是 0（女）或 1（男）");

        if (DailyBroadcastEnabled && !BaziSchedule.TryParseHhMm(BroadcastTime, out _, out _))
            errors.Add($"播报时间「{BroadcastTime}」格式非法，应为 HH:mm");

        return errors;
    }

    /// <summary>序列化为 JSON 字符串。</summary>
    public string ToJson() => JsonSerializer.Serialize(this, BaziJsonContext.Default.BaziProfile);

    /// <summary>从 JSON 反序列化；null / 空串 / 损坏内容返回默认档案，绝不抛异常。</summary>
    public static BaziProfile FromJson(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new BaziProfile();
        try
        {
            return JsonSerializer.Deserialize(json, BaziJsonContext.Default.BaziProfile) ?? new BaziProfile();
        }
        catch
        {
            return new BaziProfile();
        }
    }

    /// <summary>从文件读取档案（不存在 / 损坏时返回默认档案）。</summary>
    public static BaziProfile Load(string path)
    {
        try
        {
            return File.Exists(path) ? FromJson(File.ReadAllText(path)) : new BaziProfile();
        }
        catch
        {
            return new BaziProfile();
        }
    }

    /// <summary>写入文件（自动建目录）。失败时抛出，交由调用侧决定如何提示。</summary>
    public void Save(string path)
    {
        var dir = Path.GetDirectoryName(Path.GetFullPath(path));
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        File.WriteAllText(path, ToJson());
    }
}

/// <summary>源生成序列化上下文：编译期产出元数据，运行期零反射。</summary>
[JsonSerializable(typeof(BaziProfile))]
internal partial class BaziJsonContext : JsonSerializerContext
{
}
