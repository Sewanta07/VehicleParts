namespace VehicleParts.Models
{
    /// <summary>Line item for a purchase invoice from a vendor.</summary>
    public class PurchaseInvoiceItem
    {
        public int Id { get; set; }
        public int PurchaseInvoiceId { get; set; }
        public PurchaseInvoice PurchaseInvoice { get; set; } = null!;
        public int PartId { get; set; }
        public Part Part { get; set; } = null!;
        public int Quantity { get; set; }
        
        [System.ComponentModel.DataAnnotations.Schema.Column("UnitPrice")]
        public decimal UnitCost { get; set; }
        
        [System.ComponentModel.DataAnnotations.Schema.NotMapped]
        public decimal SubTotal => Quantity * UnitCost;
    }
}
