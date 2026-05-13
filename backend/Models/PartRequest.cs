namespace VehicleParts.Models
{
    /// <summary>Customer request for an unavailable part.</summary>
    public class PartRequest
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public Customer Customer { get; set; } = null!;
        public string PartName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
        public string Status { get; set; } = "Pending";
        public string AdminNotes { get; set; } = string.Empty;
    }
}
