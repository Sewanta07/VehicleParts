namespace VehicleParts.Models
{
    /// <summary>Tracks credit reminder emails sent to customers with outstanding balances.</summary>
    public class CreditReminder
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public Customer Customer { get; set; } = null!;
        public DateTime SentAt { get; set; } = DateTime.UtcNow;
        public int OverdueDays { get; set; }
    }
}
