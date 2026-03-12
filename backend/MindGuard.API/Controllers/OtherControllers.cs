using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MindGuard.API.Data;
using MindGuard.API.DTOs;
using MindGuard.API.Services;
using System.Security.Claims;
using System.Text;

namespace MindGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly IChatService _chat;

    public ChatController(IChatService chat) => _chat = chat;

    [HttpPost]
    public async Task<IActionResult> Chat([FromBody] ChatRequest req)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var response = await _chat.GetResponseAsync(req.Message, userId);
        return Ok(new ChatResponse(response, DateTime.UtcNow));
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ReportsController(AppDbContext db) => _db = db;

    [HttpGet("csv")]
    public async Task<IActionResult> ExportCsv([FromQuery] string? department, [FromQuery] string? riskLevel)
    {
        var query = _db.Patients.Where(p => p.IsActive).AsQueryable();
        if (!string.IsNullOrEmpty(department)) query = query.Where(p => p.Department == department);
        if (!string.IsNullOrEmpty(riskLevel)) query = query.Where(p => p.RiskLevel == riskLevel);
        var patients = await query.OrderByDescending(p => p.RiskScore).ToListAsync();

        var sb = new StringBuilder();
        sb.AppendLine("PatientCode,Department,Age,Gender,RiskScore,RiskLevel,StressLevel,AnxietyScore,DepressionScore,WorkLifeBalance,SocialSupport,SleepQuality,WorkHoursPerWeek,AssessmentDate");
        foreach (var p in patients)
            sb.AppendLine($"{p.PatientCode},{p.Department},{p.Age},{p.Gender},{p.RiskScore},{p.RiskLevel},{p.StressLevel},{p.AnxietyScore},{p.DepressionScore},{p.WorkLifeBalance},{p.SocialSupport},{p.SleepQuality},{p.WorkHoursPerWeek},{p.AssessmentDate:yyyy-MM-dd}");

        var bytes = Encoding.UTF8.GetBytes(sb.ToString());
        return File(bytes, "text/csv", $"mindguard_report_{DateTime.Now:yyyyMMdd}.csv");
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var patients = await _db.Patients.Where(p => p.IsActive).ToListAsync();
        var total = patients.Count;
        var summary = new
        {
            GeneratedAt = DateTime.UtcNow,
            TotalPatients = total,
            AverageRiskScore = total > 0 ? Math.Round(patients.Average(p => p.RiskScore), 2) : 0,
            CriticalCount = patients.Count(p => p.RiskLevel == "Critical"),
            HighCount = patients.Count(p => p.RiskLevel == "High"),
            MediumCount = patients.Count(p => p.RiskLevel == "Medium"),
            LowCount = patients.Count(p => p.RiskLevel == "Low"),
            DepartmentSummary = patients.GroupBy(p => p.Department).Select(g => new
            {
                Department = g.Key,
                Total = g.Count(),
                AverageRisk = Math.Round(g.Average(p => p.RiskScore), 2),
                HighRiskCount = g.Count(p => p.RiskLevel is "High" or "Critical")
            }).OrderByDescending(d => d.AverageRisk)
        };
        return Ok(summary);
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var users = await _db.Users.OrderBy(u => u.LastName).ToListAsync();
        return Ok(users.Select(u => new
        {
            u.Id, u.Email, u.FirstName, u.LastName, u.Role, u.Department, u.IsActive, u.CreatedAt
        }));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest req)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.FirstName = req.FirstName;
        user.LastName = req.LastName;
        user.Role = req.Role;
        user.Department = req.Department;
        user.IsActive = req.IsActive;
        await _db.SaveChangesAsync();
        return Ok(new { user.Id, user.Email, user.FirstName, user.LastName, user.Role, user.Department, user.IsActive });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.IsActive = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
