namespace VehicleParts.Models
{
    /// <summary>System notification entity for admin alerts (e.g., low stock warnings).</summary>
    public class Notification
    {
        public int Id { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public bool IsRead { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string TargetRole { get; set; } = "Admin";
        
        public int? UserId { get; set; }
        public User? User { get; set; }
    }
}
