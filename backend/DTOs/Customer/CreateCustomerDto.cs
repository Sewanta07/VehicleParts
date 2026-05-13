using System.Collections.Generic;

namespace VehicleParts.DTOs.Customer
{
    public class CreateCustomerDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public decimal CreditBalance { get; set; }
        public int RegisteredByStaffId { get; set; }
        public List<CreateVehicleDto> Vehicles { get; set; } = new();
    }
}
