using System;
using System.Collections.Generic;

namespace VehicleParts.DTOs.Purchases
{
    public class PurchaseInvoiceDto
    {
        public int Id { get; set; }
        public string VendorName { get; set; } = string.Empty;public DateTime Date { get; set; }
        public decimal TotalAmount { get; set; }
        public string Notes { get; set; } = string.Empty;public List<PurchaseInvoiceItemDto> Items { get; set; } = new List<PurchaseInvoiceItemDto>();
    }

    public class PurchaseInvoiceItemDto
    {
        public string PartName { get; set; } = string.Empty;public int Quantity { get; set; }
        public decimal UnitCost { get; set; }
        public decimal SubTotal { get; set; }
    }
}

