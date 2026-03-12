using Microsoft.EntityFrameworkCore;
using MindGuard.API.Models;

namespace MindGuard.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<RiskTrend> RiskTrends => Set<RiskTrend>();
    public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(u => u.Id);
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.Email).IsRequired().HasMaxLength(255);
            e.Property(u => u.Role).HasDefaultValue("Viewer");
        });

        modelBuilder.Entity<Patient>(e =>
        {
            e.HasKey(p => p.Id);
            e.HasIndex(p => p.PatientCode).IsUnique();
            e.Property(p => p.RiskScore).HasPrecision(5, 2);
        });

        modelBuilder.Entity<RiskTrend>(e =>
        {
            e.HasKey(r => r.Id);
            e.Property(r => r.AverageRiskScore).HasPrecision(5, 2);
        });

        modelBuilder.Entity<ChatMessage>(e =>
        {
            e.HasKey(c => c.Id);
            e.HasOne(c => c.User).WithMany().HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        // Seed default admin user
        modelBuilder.Entity<User>().HasData(new User
        {
            Id = 1,
            Email = "admin@mindguard.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            FirstName = "System",
            LastName = "Admin",
            Role = "Admin",
            Department = "Administration",
            CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            IsActive = true
        });

        // Seed sample patients
        SeedPatients(modelBuilder);
        SeedTrends(modelBuilder);
    }

    private static void SeedPatients(ModelBuilder modelBuilder)
    {
        var rng = new Random(42);
        var departments = new[] { "SDIA", "GLSI", "SSIR", "DMWM", "Embedded System & IOT", "Pre-Engineering" };
        var genders = new[] { "Male", "Female", "Other" };
        var patients = new List<Patient>();

        for (int i = 1; i <= 80; i++)
        {
            var stress = rng.NextDouble() * 10;
            var anxiety = rng.NextDouble() * 10;
            var depression = rng.NextDouble() * 10;
            var workLife = rng.NextDouble() * 10;
            var social = rng.NextDouble() * 10;
            var sleep = rng.NextDouble() * 10;
            var riskScore = Math.Round((stress * 0.25 + anxiety * 0.25 + depression * 0.3 + (10 - workLife) * 0.1 + (10 - social) * 0.05 + (10 - sleep) * 0.05), 2);
            string riskLevel = riskScore >= 7.5 ? "Critical" : riskScore >= 5.5 ? "High" : riskScore >= 3.5 ? "Medium" : "Low";

            patients.Add(new Patient
            {
                Id = i,
                PatientCode = $"MG{i:D4}",
                Department = departments[rng.Next(departments.Length)],
                Age = rng.Next(20, 60),
                Gender = genders[rng.Next(genders.Length)],
                RiskScore = riskScore,
                RiskLevel = riskLevel,
                StressLevel = Math.Round(stress, 2),
                AnxietyScore = Math.Round(anxiety, 2),
                DepressionScore = Math.Round(depression, 2),
                WorkLifeBalance = Math.Round(workLife, 2),
                SocialSupport = Math.Round(social, 2),
                SleepQuality = Math.Round(sleep, 2),
                WorkHoursPerWeek = rng.Next(35, 65),
                Notes = "",
                AssessmentDate = DateTime.UtcNow.AddDays(-rng.Next(0, 90)),
                CreatedAt = DateTime.UtcNow.AddDays(-rng.Next(0, 180)),
                IsActive = true
            });
        }
        modelBuilder.Entity<Patient>().HasData(patients);
    }

    private static void SeedTrends(ModelBuilder modelBuilder)
    {
        var rng = new Random(42);
        var departments = new[] { "SDIA", "GLSI", "SSIR", "DMWM", "Embedded System & IOT", "Pre-Engineering" };
        var trends = new List<RiskTrend>();
        int id = 1;
        for (int month = 5; month >= 0; month--)
        {
            foreach (var dept in departments)
            {
                trends.Add(new RiskTrend
                {
                    Id = id++,
                    Department = dept,
                    AverageRiskScore = Math.Round(3 + rng.NextDouble() * 5, 2),
                    HighRiskCount = rng.Next(2, 15),
                    TotalAssessed = rng.Next(20, 50),
                    RecordedAt = DateTime.UtcNow.AddMonths(-month)
                });
            }
        }
        modelBuilder.Entity<RiskTrend>().HasData(trends);
    }
}
