namespace VehicleParts.DTOs.Purchases
{
    public class CreatePurchaseInvoiceDto
    {
        public int VendorId { get; set; }
        public string Notes { get; set; } = string.Empty;
        public List<PurchaseItemDto> Items { get; set; } = [];
    }

    public class PurchaseItemDto
    {
        public int PartId { get; set; }
        public int Quantity { get; set; }
        public decimal UnitCost { get; set; }
    }
}
