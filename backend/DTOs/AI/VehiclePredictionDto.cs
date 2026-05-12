using System.Collections.Generic;

namespace VehicleParts.DTOs.AI
{
    /// <summary>
    /// Represents a single AI-generated prediction for a vehicle based on rule-based analysis.
    /// </summary>
    public class VehiclePredictionDto
    {
        public int VehicleId { get; set; }
        public string VehicleNumber { get; set; } = string.Empty;
        public string Make { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public int Year { get; set; }
        public string EngineType { get; set; } = string.Empty;
        public List<PredictionAlertDto> Predictions { get; set; } = new();
    }

    /// <summary>
    /// A single prediction alert with severity and message.
    /// </summary>
    public class PredictionAlertDto
    {
        public string Severity { get; set; } = string.Empty; // HIGH / MEDIUM / LOW / SUCCESS
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
    }
}
