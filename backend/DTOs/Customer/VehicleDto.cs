namespace VehicleParts.DTOs.Customer
{
    public class VehicleDto
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public string Make { get; set; }
        public string Model { get; set; }
        public int Year { get; set; }
        public string VehicleNumber { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}