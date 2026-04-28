using System.Collections.Generic;

namespace VehicleParts.DTOs.Reports
{
    public class FinancialReportDto
    {
        public string Period { get; set; }
        public decimal TotalRevenue { get; set; }
        public int TotalInvoices { get; set; }
        public decimal TotalDiscountsGiven { get; set; }
        public decimal TotalCreditSales { get; set; }
        public List<TopPartDto> TopSellingParts { get; set; }
        public List<RevenueBreakdownDto> RevenueBreakdown { get; set; }
    }

    public class TopPartDto
    {
        public int PartId { get; set; }
        public string PartName { get; set; }
        public int QuantitySold { get; set; }
        public decimal Revenue { get; set; }
    }

    public class RevenueBreakdownDto
    {
        public string Label { get; set; }
        public decimal Revenue { get; set; }
    }
}