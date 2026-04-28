namespace VehicleParts.DTOs.Customer
{
    public class UpdateCustomerDto
    {
        public string FullName { get; set; }
        public string Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public decimal CreditBalance { get; set; }
    }
}