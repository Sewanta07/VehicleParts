namespace VehicleParts.DTOs.Notifications
{
    /// <summary>Data transfer object for notification display.</summary>
    public class NotificationDto
    {
        public int Id { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public bool IsRead { get; set; }
        public DateTime CreatedAt { get; set; }
        public string TargetRole { get; set; } = string.Empty;
    }
}
