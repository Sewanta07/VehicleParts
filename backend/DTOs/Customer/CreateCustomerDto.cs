namespace VehicleParts.DTOs.Customer
{
    public class CreateCustomerDto
    {
        public string FullName { get; set; }
        public string Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public decimal CreditBalance { get; set; }
        public int RegisteredByStaffId { get; set; }
        public CreateVehicleDto Vehicle { get; set; }
    }
}