using System.Collections.Generic;

namespace VehicleParts.DTOs.Purchases
{
    public class CreatePurchaseInvoiceRequest
    {
        public int VendorId { get; set; }
        public string Notes { get; set; } = string.Empty;
        public List<PurchaseItemRequest> Items { get; set; } = new();
    }

    public class PurchaseItemRequest
    {
        public int PartId { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
    }
}
