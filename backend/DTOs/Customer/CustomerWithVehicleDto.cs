using System.Collections.Generic;

namespace VehicleParts.DTOs.Customer
{
    public class CustomerWithVehicleDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public decimal CreditBalance { get; set; }
        public DateTime CreatedAt { get; set; }
        public int RegisteredByStaffId { get; set; }
        public List<VehicleDto> Vehicles { get; set; } = new List<VehicleDto>();
    }
}

