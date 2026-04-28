namespace VehicleParts.Models
{
    public class Customer
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public decimal CreditBalance { get; set; } = 0;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int RegisteredByStaffId { get; set; }
        public List<Vehicle> Vehicles { get; set; } = [];
        public List<Invoice> Invoices { get; set; } = [];
    }
}
