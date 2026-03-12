using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MindGuard.API.Data;
using MindGuard.API.DTOs;
using MindGuard.API.Models;

namespace MindGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PatientsController : ControllerBase
{
    private readonly AppDbContext _db;

    public PatientsController(AppDbContext db) => _db = db;

    private static double CalculateRisk(double stress, double anxiety, double depression,
        double workLife, double social, double sleep)
    {
        return Math.Round(stress * 0.25 + anxiety * 0.25 + depression * 0.3 +
            (10 - workLife) * 0.1 + (10 - social) * 0.05 + (10 - sleep) * 0.05, 2);
    }

    private static string GetRiskLevel(double score) => score >= 7.5 ? "Critical" :
        score >= 5.5 ? "High" : score >= 3.5 ? "Medium" : "Low";

    private static PatientDto ToDto(Patient p) => new(p.Id, p.PatientCode, p.Department, p.Age, p.Gender,
        p.RiskScore, p.RiskLevel, p.StressLevel, p.AnxietyScore, p.DepressionScore,
        p.WorkLifeBalance, p.SocialSupport, p.SleepQuality, p.WorkHoursPerWeek,
        p.Notes, p.AssessmentDate, p.CreatedAt, p.IsActive);

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? department, [FromQuery] string? riskLevel,
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var query = _db.Patients.AsQueryable();
        if (!string.IsNullOrEmpty(department)) query = query.Where(p => p.Department == department);
        if (!string.IsNullOrEmpty(riskLevel)) query = query.Where(p => p.RiskLevel == riskLevel);

        var total = await query.CountAsync();
        var items = await query.OrderByDescending(p => p.RiskScore)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return Ok(new { total, page, pageSize, items = items.Select(ToDto) });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var p = await _db.Patients.FindAsync(id);
        return p == null ? NotFound() : Ok(ToDto(p));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Analyst")]
    public async Task<IActionResult> Create([FromBody] CreatePatientRequest req)
    {
        var count = await _db.Patients.CountAsync();
        var riskScore = CalculateRisk(req.StressLevel, req.AnxietyScore, req.DepressionScore,
            req.WorkLifeBalance, req.SocialSupport, req.SleepQuality);

        var patient = new Patient
        {
            PatientCode = $"MG{(count + 1):D4}",
            Department = req.Department,
            Age = req.Age,
            Gender = req.Gender,
            StressLevel = req.StressLevel,
            AnxietyScore = req.AnxietyScore,
            DepressionScore = req.DepressionScore,
            WorkLifeBalance = req.WorkLifeBalance,
            SocialSupport = req.SocialSupport,
            SleepQuality = req.SleepQuality,
            WorkHoursPerWeek = req.WorkHoursPerWeek,
            Notes = req.Notes,
            RiskScore = riskScore,
            RiskLevel = GetRiskLevel(riskScore)
        };

        _db.Patients.Add(patient);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = patient.Id }, ToDto(patient));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Analyst")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePatientRequest req)
    {
        var p = await _db.Patients.FindAsync(id);
        if (p == null) return NotFound();

        p.Department = req.Department;
        p.Age = req.Age;
        p.Gender = req.Gender;
        p.StressLevel = req.StressLevel;
        p.AnxietyScore = req.AnxietyScore;
        p.DepressionScore = req.DepressionScore;
        p.WorkLifeBalance = req.WorkLifeBalance;
        p.SocialSupport = req.SocialSupport;
        p.SleepQuality = req.SleepQuality;
        p.WorkHoursPerWeek = req.WorkHoursPerWeek;
        p.Notes = req.Notes;
        p.IsActive = req.IsActive;
        p.RiskScore = CalculateRisk(req.StressLevel, req.AnxietyScore, req.DepressionScore,
            req.WorkLifeBalance, req.SocialSupport, req.SleepQuality);
        p.RiskLevel = GetRiskLevel(p.RiskScore);
        p.AssessmentDate = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(ToDto(p));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var p = await _db.Patients.FindAsync(id);
        if (p == null) return NotFound();
        p.IsActive = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
