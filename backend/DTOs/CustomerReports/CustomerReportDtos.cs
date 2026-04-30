using System;

namespace VehicleParts.DTOs.CustomerReports
{
    public class RegularCustomerDto
    {
        public int CustomerId { get; set; }
        public string FullName { get; set; } = string.Empty;public string Phone { get; set; } = string.Empty;public int TotalVisits { get; set; }
        public DateTime LastVisit { get; set; }
    }

    public class HighSpenderDto
    {
        public int CustomerId { get; set; }
        public string FullName { get; set; } = string.Empty;public string Phone { get; set; } = string.Empty;public decimal TotalSpent { get; set; }
        public int TotalInvoices { get; set; }
    }

    public class PendingCreditDto
    {
        public int CustomerId { get; set; }
        public string FullName { get; set; } = string.Empty;public string Phone { get; set; } = string.Empty;public string Email { get; set; } = string.Empty;public decimal CreditBalance { get; set; }
        public int DaysOverdue { get; set; }
        public DateTime OldestUnpaidInvoiceDate { get; set; }
    }
}

