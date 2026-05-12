namespace VehicleParts.DTOs.Parts
{
    public class CreatePartRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public int VendorId { get; set; }
    }
}
