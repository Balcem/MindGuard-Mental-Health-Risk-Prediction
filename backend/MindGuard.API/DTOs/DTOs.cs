namespace MindGuard.API.DTOs;

// Auth
public record LoginRequest(string Email, string Password);
public record RegisterRequest(string Email, string Password, string FirstName, string LastName, string Role, string? Department);
public record AuthResponse(string Token, string Email, string Role, string FirstName, string LastName, int UserId);

// User
public record UserDto(int Id, string Email, string FirstName, string LastName, string Role, string? Department, bool IsActive, DateTime CreatedAt);
public record UpdateUserRequest(string FirstName, string LastName, string Role, string? Department, bool IsActive);

// Patient
public record PatientDto(int Id, string PatientCode, string Department, int Age, string Gender,
    double RiskScore, string RiskLevel, double StressLevel, double AnxietyScore, double DepressionScore,
    double WorkLifeBalance, double SocialSupport, double SleepQuality, int WorkHoursPerWeek,
    string Notes, DateTime AssessmentDate, DateTime CreatedAt, bool IsActive);

public record CreatePatientRequest(string Department, int Age, string Gender, double StressLevel,
    double AnxietyScore, double DepressionScore, double WorkLifeBalance, double SocialSupport,
    double SleepQuality, int WorkHoursPerWeek, string Notes);

public record UpdatePatientRequest(string Department, int Age, string Gender, double StressLevel,
    double AnxietyScore, double DepressionScore, double WorkLifeBalance, double SocialSupport,
    double SleepQuality, int WorkHoursPerWeek, string Notes, bool IsActive);

// Dashboard
public record DashboardKpiDto(
    int TotalPatients, int HighRiskCount, int CriticalCount, double AverageRiskScore,
    double RiskChangePercent, int AssessedThisMonth);

public record DepartmentRiskDto(string Department, double AverageRisk, int Total, int HighRisk, int Critical);

public record TrendDataDto(string Period, double AverageRisk, int HighRiskCount, int Total);

public record FeatureImportanceDto(string Feature, double Importance);

public record RiskDistributionDto(string Level, int Count, double Percentage);

// Chat
public record ChatRequest(string Message);
public record ChatResponse(string Response, DateTime Timestamp);
