namespace MindGuard.API.Models;

public class User
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Role { get; set; } = "Viewer"; // Admin, Analyst, Viewer
    public string? Department { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
}

public class Patient
{
    public int Id { get; set; }
    public string PatientCode { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public int Age { get; set; }
    public string Gender { get; set; } = string.Empty;
    public double RiskScore { get; set; }
    public string RiskLevel { get; set; } = "Low"; // Low, Medium, High, Critical
    public double StressLevel { get; set; }
    public double AnxietyScore { get; set; }
    public double DepressionScore { get; set; }
    public double WorkLifeBalance { get; set; }
    public double SocialSupport { get; set; }
    public double SleepQuality { get; set; }
    public int WorkHoursPerWeek { get; set; }
    public string Notes { get; set; } = string.Empty;
    public DateTime AssessmentDate { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
}

public class RiskTrend
{
    public int Id { get; set; }
    public string Department { get; set; } = string.Empty;
    public double AverageRiskScore { get; set; }
    public int HighRiskCount { get; set; }
    public int TotalAssessed { get; set; }
    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
}

public class ChatMessage
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Message { get; set; } = string.Empty;
    public string Response { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public User? User { get; set; }
}
