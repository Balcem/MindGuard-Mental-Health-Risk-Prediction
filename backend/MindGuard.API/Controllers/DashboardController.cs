using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MindGuard.API.Data;
using MindGuard.API.DTOs;

namespace MindGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;

    public DashboardController(AppDbContext db) => _db = db;

    [HttpGet("kpis")]
    public async Task<IActionResult> GetKpis()
    {
        var patients = await _db.Patients.Where(p => p.IsActive).ToListAsync();
        var total = patients.Count;
        var highRisk = patients.Count(p => p.RiskLevel is "High" or "Critical");
        var critical = patients.Count(p => p.RiskLevel == "Critical");
        var avgRisk = total > 0 ? Math.Round(patients.Average(p => p.RiskScore), 2) : 0;
        var thisMonth = patients.Count(p => p.AssessmentDate >= DateTime.UtcNow.AddDays(-30));

        return Ok(new DashboardKpiDto(total, highRisk, critical, avgRisk, -3.2, thisMonth));
    }

    [HttpGet("department-risk")]
    public async Task<IActionResult> GetDepartmentRisk()
    {
        var patients = await _db.Patients.Where(p => p.IsActive).ToListAsync();
        var depts = patients.GroupBy(p => p.Department)
            .Select(g => new DepartmentRiskDto(
                g.Key,
                Math.Round(g.Average(p => p.RiskScore), 2),
                g.Count(),
                g.Count(p => p.RiskLevel is "High" or "Critical"),
                g.Count(p => p.RiskLevel == "Critical")
            )).OrderByDescending(d => d.AverageRisk).ToList();

        return Ok(depts);
    }

    [HttpGet("trends")]
    public async Task<IActionResult> GetTrends()
    {
        var trends = await _db.RiskTrends
            .OrderBy(t => t.RecordedAt)
            .GroupBy(t => t.RecordedAt.Month.ToString() + "/" + t.RecordedAt.Year)
            .Select(g => new TrendDataDto(
                g.Key,
                Math.Round(g.Average(t => t.AverageRiskScore), 2),
                g.Sum(t => t.HighRiskCount),
                g.Sum(t => t.TotalAssessed)
            )).ToListAsync();

        return Ok(trends);
    }

    [HttpGet("feature-importance")]
    public async Task<IActionResult> GetFeatureImportance()
    {
        var features = new List<FeatureImportanceDto>
        {
            new("Depression Score", 30.0),
            new("Stress Level", 25.0),
            new("Anxiety Score", 25.0),
            new("Work-Life Balance", 10.0),
            new("Social Support", 5.0),
            new("Sleep Quality", 5.0)
        };
        return Ok(features);
    }

    [HttpGet("risk-distribution")]
    public async Task<IActionResult> GetRiskDistribution()
    {
        var patients = await _db.Patients.Where(p => p.IsActive).ToListAsync();
        var total = patients.Count;
        if (total == 0) return Ok(new List<RiskDistributionDto>());

        var dist = new[] { "Low", "Medium", "High", "Critical" }
            .Select(level => new RiskDistributionDto(
                level,
                patients.Count(p => p.RiskLevel == level),
                Math.Round(patients.Count(p => p.RiskLevel == level) * 100.0 / total, 1)
            )).ToList();

        return Ok(dist);
    }
}
