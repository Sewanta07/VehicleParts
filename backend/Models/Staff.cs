using System;

namespace VehicleParts.Models
{
    public class Staff
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public string EmployeeCode { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;
        public DateTime HiredAt { get; set; } = DateTime.UtcNow;
    }
}
