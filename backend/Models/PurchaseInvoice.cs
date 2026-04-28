using System;

namespace VehicleParts.Models
{
    /// <summary>Invoice recording parts purchased from a vendor.</summary>
    public class PurchaseInvoice
    {
        public int Id { get; set; }
        public int VendorId { get; set; }
        public Vendor Vendor { get; set; } = null!;
        public int AdminId { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime PurchaseDate { get; set; } = DateTime.UtcNow;
        public DateTime Date { get; set; } = DateTime.UtcNow;
        public string Notes { get; set; } = string.Empty;
        public ICollection<PurchaseInvoiceItem> Items { get; set; } = [];
    }
}
