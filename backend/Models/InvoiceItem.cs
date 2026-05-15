namespace VehicleParts.Models
{
    public class InvoiceItem
    {
        public int Id { get; set; }
        public int InvoiceId { get; set; }
        public int PartId { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal UnitCost { get; set; }
        public decimal SubTotal { get; set; }
        public Invoice Invoice { get; set; } = null!;
        public Part Part { get; set; } = null!;
    }
}
