using VehicleParts.Models;

namespace VehicleParts.DTOs.Auth
{
    public class RegisterDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public UserRole Role { get; set; }
        public VehicleParts.DTOs.Customer.CreateVehicleDto Vehicle { get; set; }
    }
}

