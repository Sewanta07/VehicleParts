namespace VehicleParts.DTOs.Customer
{
    public class CreateVehicleDto
    {
        public string Make { get; set; }
        public string Model { get; set; }
        public int Year { get; set; }
        public string VehicleNumber { get; set; }
    }
}