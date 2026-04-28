namespace VehicleParts.DTOs.Invoices
{
    public class InvoiceItemDto
    {
        public int Id { get; set; }
        public int PartId { get; set; }
        public string PartName { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal SubTotal { get; set; }
    }
}