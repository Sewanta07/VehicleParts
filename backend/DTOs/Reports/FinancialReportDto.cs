using System.Collections.Generic;

namespace VehicleParts.DTOs.Reports
{
    public class FinancialReportDto
    {
        public string Period { get; set; } = string.Empty;public decimal TotalRevenue { get; set; }
        public decimal TotalProfit { get; set; }
        public decimal TotalPurchases { get; set; }
        public int TotalInvoices { get; set; }
        public decimal TotalDiscountsGiven { get; set; }
        public decimal TotalCreditSales { get; set; }
        public bool HasData { get; set; }
        public string Message { get; set; } = string.Empty;
        public List<TopPartDto> TopSellingParts { get; set; } = new List<TopPartDto>();
        public List<RevenueBreakdownDto> RevenueBreakdown { get; set; } = new List<RevenueBreakdownDto>();
    }

    public class TopPartDto
    {
        public int PartId { get; set; }
        public string PartName { get; set; } = string.Empty;public int QuantitySold { get; set; }
        public decimal Revenue { get; set; }
    }

    public class RevenueBreakdownDto
    {
        public string Label { get; set; } = string.Empty;public decimal Revenue { get; set; }
    }
}

