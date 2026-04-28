using System.Collections.Generic;

namespace VehicleParts.DTOs.Customer
{
    public class CustomerWithVehicleDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }
        public string Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public decimal CreditBalance { get; set; }
        public DateTime CreatedAt { get; set; }
        public int RegisteredByStaffId { get; set; }
        public List<VehicleDto> Vehicles { get; set; }
    }
}