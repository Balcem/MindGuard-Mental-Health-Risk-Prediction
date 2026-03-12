using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MindGuard.API.Data;
using MindGuard.API.Models;

namespace MindGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AssessmentController : ControllerBase
{
    private readonly AppDbContext _db;

    public AssessmentController(AppDbContext db) => _db = db;

    public record AssessmentRequest(
        string Gender,
        string Occupation,
        string Department,
        int Age,
        string DaysIndoors,
        string GrowingStress,
        string ChangesHabits,
        string MentalHealthHistory,
        string CopingStruggles,
        string WorkInterest,
        string SocialWeakness,
        string FamilyHistory,
        string Treatment,
        string SelfEmployed,
        string MentalHealthInterview,
        string CareOptions
    );

    public record AssessmentResult(
        string PatientCode,
        string RiskLevel,
        double RiskScore,
        string Message,
        string[] Recommendations
    );

    [HttpPost]
    public async Task<IActionResult> Submit([FromBody] AssessmentRequest req)
    {
        // Map categorical answers to numeric scores for risk calculation
        double stressScore     = MapYesNoMaybe(req.GrowingStress);
        double anxietyScore    = MapYesNoMaybe(req.CopingStruggles);
        double depressionScore = MapSocialWeakness(req.SocialWeakness);
        double workLife        = MapWorkInterest(req.WorkInterest);
        double socialSupport   = MapYesNoMaybeInverse(req.SocialWeakness);
        double sleepQuality    = MapHabits(req.ChangesHabits);
        int workHours          = MapDaysIndoors(req.DaysIndoors);

        // Calculate risk score
        double riskScore = Math.Round(
            stressScore * 0.25 +
            anxietyScore * 0.25 +
            depressionScore * 0.30 +
            (10 - workLife) * 0.10 +
            (10 - socialSupport) * 0.05 +
            (10 - sleepQuality) * 0.05,
        2);

        riskScore = Math.Min(10, Math.Max(0, riskScore));

        string riskLevel = riskScore >= 7.5 ? "Critical"
            : riskScore >= 5.5 ? "High"
            : riskScore >= 3.5 ? "Medium"
            : "Low";

        // Generate patient code
        var count = await _db.Patients.CountAsync();
        var patientCode = $"MG{(count + 1):D4}";

        // Save to DB
        var patient = new Patient
        {
            PatientCode        = patientCode,
            Department         = req.Department ?? "Unknown",
            Age                = req.Age,
            Gender             = req.Gender,
            StressLevel        = stressScore,
            AnxietyScore       = anxietyScore,
            DepressionScore    = depressionScore,
            WorkLifeBalance    = workLife,
            SocialSupport      = socialSupport,
            SleepQuality       = sleepQuality,
            WorkHoursPerWeek   = workHours,
            RiskScore          = riskScore,
            RiskLevel          = riskLevel,
            Notes              = $"Self-assessment. Days indoors: {req.DaysIndoors}. Family history: {req.FamilyHistory}. Treatment: {req.Treatment}.",
            AssessmentDate     = DateTime.UtcNow,
            CreatedAt          = DateTime.UtcNow,
            IsActive           = true
        };

        _db.Patients.Add(patient);
        await _db.SaveChangesAsync();

        // Generate personalized recommendations
        var recommendations = GenerateRecommendations(riskLevel, req);

        string message = riskLevel switch
        {
            "Critical" => "Your responses indicate a critical level of mental health risk. Please seek professional support immediately.",
            "High"     => "Your responses indicate elevated mental health risk. We strongly recommend speaking with a counselor soon.",
            "Medium"   => "Your responses indicate moderate mental health concerns. Consider reaching out to a mental health professional.",
            "Low"      => "Your responses indicate low mental health risk. Keep maintaining healthy habits and routines.",
            _          => ""
        };

        return Ok(new AssessmentResult(patientCode, riskLevel, riskScore, message, recommendations));
    }

    private static string[] GenerateRecommendations(string riskLevel, AssessmentRequest req)
    {
        var recs = new List<string>();

        if (req.GrowingStress == "Yes")
            recs.Add("Practice daily stress management techniques such as deep breathing or meditation.");
        if (req.SocialWeakness == "Yes")
            recs.Add("Try to engage in at least one social activity per week, even if small.");
        if (req.WorkInterest == "No")
            recs.Add("Break your work/study into small tasks and reward yourself for completing them.");
        if (req.ChangesHabits == "Yes")
            recs.Add("Re-establish a consistent daily routine including regular sleep and meal times.");
        if (req.DaysIndoors == "More than 2 months" || req.DaysIndoors == "31-60 days")
            recs.Add("Spend at least 20 minutes outdoors daily — sunlight significantly improves mood.");
        if (req.CopingStruggles == "Yes")
            recs.Add("Consider speaking with a counselor about coping strategies tailored to your situation.");
        if (riskLevel is "High" or "Critical")
            recs.Add("Contact your institution's mental health services or a professional counselor as soon as possible.");
        if (recs.Count == 0)
            recs.Add("Continue maintaining your current healthy habits and check in with yourself regularly.");

        return recs.ToArray();
    }

    // Mapping helpers
    private static double MapYesNoMaybe(string val) => val switch
    {
        "Yes"   => 8.0,
        "Maybe" => 5.0,
        "No"    => 2.0,
        _       => 5.0
    };

    private static double MapYesNoMaybeInverse(string val) => val switch
    {
        "Yes"   => 2.0,
        "Maybe" => 5.0,
        "No"    => 8.0,
        _       => 5.0
    };

    private static double MapSocialWeakness(string val) => val switch
    {
        "Yes"   => 7.5,
        "Maybe" => 5.0,
        "No"    => 2.5,
        _       => 5.0
    };

    private static double MapWorkInterest(string val) => val switch
    {
        "Yes"   => 8.0,
        "Maybe" => 5.0,
        "No"    => 2.0,
        _       => 5.0
    };

    private static double MapHabits(string val) => val switch
    {
        "Yes"   => 3.0,
        "Maybe" => 5.5,
        "No"    => 8.0,
        _       => 5.0
    };

    private static int MapDaysIndoors(string val) => val switch
    {
        "Go out Every day"       => 35,
        "1-14 days"              => 40,
        "15-30 days"             => 45,
        "31-60 days"             => 55,
        "More than 2 months"     => 65,
        _                        => 40
    };
}
