using System.Globalization;
using System.Text.Json;
using BaziCore;

// One request over stdin; no profile files, networking or background process.
var json = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
try {
    using var request = JsonDocument.Parse(Console.In.ReadToEnd());
    var root = request.RootElement;
    if (root.TryGetProperty("selfTest", out var check) && check.GetBoolean()) {
        Console.WriteLine(JsonSerializer.Serialize(new { calendar = BaziEngine.VerifyKnownCases(), fortune = DailyFortuneBuilder.SelfCheck() }, json));
        return;
    }
    var date = DateTime.ParseExact(root.GetProperty("date").GetString()!, "yyyy-MM-dd", CultureInfo.InvariantCulture);
    if (date.Year < 1900 || date.Year > 2100) throw new ArgumentException("日期需在 1900–2100 年内");
    var today = BaziEngine.ComputeToday(date);
    BaziChart? chart = null; DailyFortune? fortune = null; string? personalElement = null;
    if (root.TryGetProperty("profile", out var input) && input.ValueKind == JsonValueKind.Object) {
        var p = JsonSerializer.Deserialize<BaziProfile>(input.GetRawText(), new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;
        var errors = p.Validate();
        if (errors.Count > 0) throw new ArgumentException(string.Join("；", errors));
        chart = BaziEngine.ComputeProfile(p);
        personalElement = BaziEngine.ElementOfGan(chart.DayMaster);
        fortune = DailyFortuneBuilder.Build(p, chart, today);
    }
    Console.WriteLine(JsonSerializer.Serialize(new { source = "BaziCore / lunar-csharp 1.6.8", today, chart, fortune, personalElement }, json));
} catch (Exception) {
    Console.WriteLine(JsonSerializer.Serialize(new { error = "日期或出生资料无效，请检查历法、闰月及日期范围。" }, json));
    Environment.ExitCode = 1;
}
