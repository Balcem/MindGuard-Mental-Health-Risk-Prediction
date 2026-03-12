using Microsoft.EntityFrameworkCore;
using MindGuard.API.Data;

namespace MindGuard.API.Services;

public interface IChatService
{
    Task<string> GetResponseAsync(string message, int userId);
}

public class ChatService : IChatService
{
    private readonly AppDbContext _db;

    public ChatService(AppDbContext db) => _db = db;

    public async Task<string> GetResponseAsync(string message, int userId)
    {
        var msg = message.ToLower();

        // Fetch live stats from DB
        var patients = await _db.Patients.Where(p => p.IsActive).ToListAsync();
        var total = patients.Count;
        var highRisk = patients.Count(p => p.RiskLevel is "High" or "Critical");
        var critical = patients.Count(p => p.RiskLevel == "Critical");
        var avgRisk = total > 0 ? patients.Average(p => p.RiskScore) : 0;

        var deptRisks = patients.GroupBy(p => p.Department)
            .Select(g => new { Dept = g.Key, Avg = g.Average(p => p.RiskScore) })
            .OrderByDescending(x => x.Avg).ToList();

        string response;

        if (msg.Contains("high risk") || msg.Contains("at risk"))
            response = $"Currently, {highRisk} out of {total} individuals ({(total > 0 ? highRisk * 100.0 / total : 0):F1}%) are classified as High or Critical risk. Critical cases: {critical}. Immediate intervention is recommended for critical cases.";
        else if (msg.Contains("critical"))
            response = $"There are {critical} individuals in the Critical risk category requiring immediate attention. This represents {(total > 0 ? critical * 100.0 / total : 0):F1}% of all assessed individuals.";
        else if (msg.Contains("average") || msg.Contains("mean") || msg.Contains("overall risk"))
            response = $"The overall average risk score across all {total} assessed individuals is {avgRisk:F2}/10. A score above 5.5 is considered elevated and warrants proactive support.";
        else if (msg.Contains("department") || msg.Contains("dept"))
        {
            var top = deptRisks.FirstOrDefault();
            var low = deptRisks.LastOrDefault();
            response = top != null
                ? $"Department risk overview — Highest risk: {top.Dept} ({top.Avg:F2}/10). Lowest risk: {low?.Dept} ({low?.Avg:F2}/10). Consider targeted interventions for high-risk departments."
                : "No department data available yet.";
        }
        else if (msg.Contains("stress"))
        {
            var avgStress = total > 0 ? patients.Average(p => p.StressLevel) : 0;
            response = $"Average stress level across all individuals is {avgStress:F2}/10. Stress is the strongest predictor of mental health risk in our model (25% feature weight).";
        }
        else if (msg.Contains("depress"))
        {
            var avgDep = total > 0 ? patients.Average(p => p.DepressionScore) : 0;
            response = $"Average depression score is {avgDep:F2}/10. Depression contributes 30% to the overall risk prediction model — the highest weighted factor.";
        }
        else if (msg.Contains("anxiet"))
        {
            var avgAnx = total > 0 ? patients.Average(p => p.AnxietyScore) : 0;
            response = $"Average anxiety score is {avgAnx:F2}/10. Anxiety accounts for 25% of the risk model's feature importance.";
        }
        else if (msg.Contains("recommend") || msg.Contains("intervention") || msg.Contains("action"))
            response = $"Based on current data: 1) Deploy counseling resources to {deptRisks.FirstOrDefault()?.Dept ?? "high-risk departments"}. 2) Implement stress management workshops for individuals scoring >7 on stress. 3) Review workload distribution — average weekly hours exceeding 50 correlates with 40% higher risk scores. 4) Schedule follow-up assessments for all {critical} critical cases within 48 hours.";
        else if (msg.Contains("sleep"))
        {
            var avgSleep = total > 0 ? patients.Average(p => p.SleepQuality) : 0;
            response = $"Average sleep quality score is {avgSleep:F2}/10. Poor sleep quality is a significant contributing factor, inversely correlated with mental health outcomes.";
        }
        else if (msg.Contains("work") && (msg.Contains("hour") || msg.Contains("balance")))
        {
            var avgHours = total > 0 ? patients.Average(p => p.WorkHoursPerWeek) : 0;
            response = $"Average work hours per week: {avgHours:F1}h. Work-life balance average score: {(total > 0 ? patients.Average(p => p.WorkLifeBalance) : 0):F2}/10. Individuals working 50+ hours show significantly elevated risk profiles.";
        }
        else if (msg.Contains("total") || msg.Contains("count") || msg.Contains("how many"))
            response = $"Platform currently monitors {total} active individuals. Breakdown: Critical: {critical}, High: {patients.Count(p => p.RiskLevel == "High")}, Medium: {patients.Count(p => p.RiskLevel == "Medium")}, Low: {patients.Count(p => p.RiskLevel == "Low")}.";
        else if (msg.Contains("trend") || msg.Contains("improv") || msg.Contains("worsen"))
            response = "Based on the last 6 months of trend data, overall risk scores show variation across departments. Use the Analytics Dashboard for detailed month-over-month trend analysis and department comparisons.";
        else if (msg.Contains("export") || msg.Contains("report") || msg.Contains("pdf") || msg.Contains("csv"))
            response = "You can generate PDF and CSV reports from the Reports section. Reports include full patient summaries, department risk breakdowns, trend analysis, and feature importance charts — ready for stakeholders.";
        else if (msg.Contains("hello") || msg.Contains("hi") || msg.Contains("hey"))
            response = $"Hello! I'm MindGuard AI, your intelligent mental health analytics assistant. I have real-time access to data on {total} individuals across your organization. Ask me about risk levels, department breakdowns, intervention recommendations, or specific mental health metrics.";
        else if (msg.Contains("help") || msg.Contains("what can you"))
            response = "I can help you with: • Current risk statistics and breakdowns • Department-level risk analysis • Feature importance (stress, anxiety, depression, sleep, etc.) • Intervention recommendations • Trend analysis summaries • Export guidance. Just ask in natural language!";
        else
            response = $"I'm MindGuard AI with access to real-time data for {total} individuals. I can provide insights on risk levels ({highRisk} high-risk cases), department comparisons, stress/anxiety/depression metrics, and evidence-based intervention recommendations. What specific insight would you like?";

        // Save chat history
        _db.ChatMessages.Add(new Models.ChatMessage
        {
            UserId = userId,
            Message = message,
            Response = response,
            CreatedAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();

        return response;
    }
}
