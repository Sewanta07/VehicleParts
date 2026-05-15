namespace VehicleParts.DTOs.Parts
{
    public class PartDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;public string Description { get; set; } = string.Empty;public string Category { get; set; } = string.Empty;public decimal Price { get; set; }
        public decimal UnitCost { get; set; }
        public int StockQuantity { get; set; }
        public int VendorId { get; set; }
        public string VendorName { get; set; } = string.Empty;public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}

