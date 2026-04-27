using System;
using System.Collections.Generic;

namespace VehicleParts.Models
{
    public class Invoice
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public DateTime Date { get; set; }
        public decimal TotalAmount { get; set; }
        public bool IsCredit { get; set; }
        public bool IsPaid { get; set; }
        public Customer Customer { get; set; }
        public ICollection<InvoiceItem> Items { get; set; }
    }
}
