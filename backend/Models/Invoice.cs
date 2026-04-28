using System;
using System.Collections.Generic;

namespace VehicleParts.Models
{
    public class Invoice
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public Customer Customer { get; set; } = null!;
        public DateTime Date { get; set; } = DateTime.UtcNow;
        public decimal TotalAmount { get; set; }
        public bool DiscountApplied { get; set; } = false;
        public decimal DiscountAmount { get; set; } = 0;
        public decimal FinalAmount { get; set; }
        public bool IsCredit { get; set; } = false;
        public bool IsPaid { get; set; } = false;
        public bool EmailSent { get; set; } = false;
        public int CreatedByStaffId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public ICollection<InvoiceItem> Items { get; set; } = [];
    }
}
