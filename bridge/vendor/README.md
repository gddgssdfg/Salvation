# BaziCore —— 独立命理计算库

从 Neko 桌宠的命理插件（`com.lantern.bazi`）里摘出来的**纯计算内核**，只保留两件事：

- **P0**：生日录入 → 四柱 / 日主 / 五行 / 纳音 / 十神 / 星座 / 大运起运
- **P2**：任意一天的黄历 → 与用户日主比对 → 拼装每日运势

不含、也不需要：AI 咨询（DeepSeek / API Key / DPAPI）、MBTI 问卷、任何 UI、任何宿主框架依赖。
没有网络调用，没有 IO（除了你自己显式调 `Load/Save`），没有定时器。

## 目录

```
bazi-core/
├─ BaziCore/                 类库（net8.0，唯一依赖 lunar-csharp）
│  ├─ BaziProfile.cs         档案：生日 / 性别 / 历法 / 播报设置 + 校验 + JSON 存取
│  ├─ BaziEngine.cs          排盘 + 当日黄历（BaziChart / BaziToday 值对象）
│  ├─ DailyFortuneBuilder.cs 运势拼装（四段式）+ 五行生克关系
│  └─ BaziSchedule.cs        「下一次播报时刻」纯函数
├─ BaziCore.Demo/            控制台示例（跑一遍能看到全部输出）
└─ build.sh                  构建包装（见文末「环境坑」）
```

## 快速开始

```bash
./build.sh run --project BaziCore.Demo/BaziCore.Demo.csproj
```

在自己的项目里引用：

```xml
<ProjectReference Include="...\bazi-core\BaziCore\BaziCore.csproj" />
```

最小用法：

```csharp
using BaziCore;

// 1. 录档案（公历；农历则 IsLunar = true，闰月再设 LeapMonth）
var profile = new BaziProfile
{
    Year = 1981, Month = 1, Day = 29, Hour = 23, Minute = 37,
    Gender = 0,              // 0 = 女，1 = 男
    BroadcastTime = "08:00",
};

var errors = profile.Validate();
if (errors.Count > 0) { /* 提示用户 */ }

// 2. 排盘
var chart = BaziEngine.ComputeProfile(profile);
Console.WriteLine(chart.FourPillars);   // 庚申 己丑 丁未 壬子
Console.WriteLine(chart.DayMaster);     // 丁
Console.WriteLine(chart.YunStartText);  // 1989-02-18

// 3. 今日运势（一句话 + 多段完整版）
var fortune = DailyFortuneBuilder.Build(profile, DateTime.Today);
Console.WriteLine(fortune.Short);
Console.WriteLine(fortune.Full);

// 4. 下次播报时刻（只算，不定时）
var next = BaziSchedule.NextBroadcastTime(DateTime.Now, "08:00");
```

## API 速查

| 成员 | 作用 |
|---|---|
| `BaziProfile.Validate()` | 范围校验（年月日 / 时分 / 性别 / 播报格式），返回错误列表 |
| `BaziProfile.ToJson()` / `FromJson()` | 序列化；损坏内容回退默认档案，不抛 |
| `BaziProfile.Load(path)` / `Save(path)` | 落文件；不想用文件就自己接数据库 |
| `BaziEngine.ComputeProfile(profile)` | 排盘 → `BaziChart` |
| `BaziEngine.ComputeToday(date)` | 当日黄历 → `BaziToday`（日柱 / 宜忌 / 吉神 / 方位 / 冲煞 / 值日天神 / 节气） |
| `BaziEngine.ElementOfGan/OfZhi` | 干支 → 五行 |
| `DailyFortuneBuilder.Build(profile, date)` | 运势拼装（内部自己排盘 + 算黄历） |
| `DailyFortuneBuilder.Relation(todayEl, userEl)` | 五行关系：同气 / 生 / 泄 / 克 / 耗 |
| `BaziSchedule.NextBroadcastTime(now, "HH:mm")` | 严格晚于 now 的下一个绝对时刻（含跨日进位） |
| `BaziSchedule.TimeUntilNext(now, "HH:mm")` | 距下次还有多久 |
| `BaziEngine.VerifyKnownCases()` | 历法回归用例（起运 + 立春换年柱），返回 "OK" 或失败详情 |
| `DailyFortuneBuilder.SelfCheck()` | 生克 5 例 + 拼装冒烟 |

## 播报调度怎么接

库只给绝对时刻，定时器由你拿 —— 这样不会跟任何 UI 框架 / 游戏主循环/ 协程绑定：

```csharp
void ScheduleNext(DateTime now)
{
    if (!BaziSchedule.TryParseHhMm(profile.BroadcastTime, out var h, out var m)) return;
    var next = BaziSchedule.NextBroadcastTime(now, h, m);
    var delay = next - now;

    var timer = new System.Timers.Timer(delay.TotalMilliseconds) { AutoReset = false };
    timer.Elapsed += (_, _) =>
    {
        timer.Dispose();
        var f = DailyFortuneBuilder.Build(profile, DateTime.Today);
        Show(f.Short);                 // 你的气泡 / Toast / 控制台
        ScheduleNext(DateTime.Now);    // 关键：播完立刻续排次日
    };
    timer.Start();
}
```

**为什么不用「每分钟轮询 + 比对 HH:mm」**：目标那一分钟只要进程挂起、休眠恢复、时钟跳变或主循环卡顿，
就整天漏播（下次要等 24 小时）。绝对时刻 + 一次性定时器，恢复调度时能补触发。

## 依赖与边界

- **唯一依赖**：`lunar-csharp 1.6.8`（农历 / 干支 / 黄历数据源）。纯托管代码，跨平台。
- **目标框架**：`net8.0`，无 WPF / WinForms 依赖，可用于控制台、WPF、Avalonia、Godot、Unity、ASP.NET。
- **数据来源**：所有历法与干支一律本地算，**不调 AI**。AI 解读是另一层的事，这个库不掺和。
- **时间基准**：`ComputeToday` 内部取当日正午，规避 23:00 日界对「日柱」的干扰。需要精确到时辰的时柱，
  请确保 `Hour` 已填（未填则按正午算，`HasTime == false`，时柱为空）。
- **异常**：`ComputeProfile` 对**不存在的农历日期**（如不存在的闰月、月大月小不符）会由 lunar 抛异常。
  公历日期请先过 `Validate()`；农历日期建议包 try/catch 给用户友好提示。

## 环境坑（本机）

Git Bash 不导出 Windows 已知目录变量，直接 `dotnet build` 会在 NuGet restore 崩于：

```
error : Value cannot be null. (Parameter 'path1')
```

`build.sh` 已补齐 `PROGRAMFILES / PROGRAMDATA / APPDATA / LOCALAPPDATA / USERPROFILE / DOTNET_CLI_HOME`
再透传，**用它代替 dotnet 命令即可**。另注意构建内存：带 `-m:2 -nodeReuse:false`
（大小写敏感，全小写会被静默忽略），避免常驻的编译节点吃光内存。

## 与 Neko 原插件的差异

| 项 | Neko 插件 | 本库 |
|---|---|---|
| 命名空间 | `DesktopPet.Builtin.Bazi` | `BaziCore` |
| 持久化 | `IPluginStorage`（宿主注入） | `ToJson/FromJson` + 可选文件 `Load/Save` |
| MBTI / AI / API Key | 有（P3 / P4） | **已剔除** |
| UI（设置页 / 咨询窗） | WPF | **已剔除** |
| 调度 | `IScheduler.At` | `BaziSchedule` 只算时刻 |
| 序列化 | 源生成 JsonContext（防 ALC 钉根） | 同为源生成（AOT / trimming 友好） |

算法、文案、边界处理均与原插件一致 —— 原插件里那两条实测校准过的历法用例（起运 1989-02-18、
立春换年柱 庚子→辛丑）已搬成 `VerifyKnownCases()`，构建时跑一次就知道 lunar 有没有算错。
