using System;

namespace VehicleParts.Models
{
    public class CreditPayment
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public int InvoiceId { get; set; }
        public DateTime DueDate { get; set; }
        public DateTime? PaidDate { get; set; }
        public Customer Customer { get; set; } = null!;
        public Invoice Invoice { get; set; } = null!;
    }
}
