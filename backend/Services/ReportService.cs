using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.Reports;
using VehicleParts.Models;

namespace VehicleParts.Services {
public class ReportService : IReportService {
  private readonly AppDbContext _db;

  public ReportService(AppDbContext db) { _db = db; }

  public async Task<FinancialReportDto> GetDailyReportAsync(DateTime date) {
    var invoices = await _db.Invoices
      .Include(i => i.Items).ThenInclude(item => item.Part)
      .Where(i => i.Date.Date == date.Date)
      .ToListAsync();
    var breakdown = invoices
      .GroupBy(i => i.Date.Hour)
      .OrderBy(g => g.Key)
      .Select(g => new RevenueBreakdownDto { Label = $"{g.Key:00}:00", Revenue = g.Sum(x => x.FinalAmount) })
      .ToList();
    return BuildReport($"{date:dd MMM yyyy}", invoices, breakdown, "No invoice data found for selected date.");
  }

  public async Task<FinancialReportDto> GetMonthlyReportAsync(int year, int month) {
    var invoices = await _db.Invoices
      .Include(i => i.Items).ThenInclude(item => item.Part)
      .Where(i => i.Date.Year == year && i.Date.Month == month)
      .ToListAsync();
    var breakdown = invoices
      .GroupBy(i => i.Date.Day)
      .OrderBy(g => g.Key)
      .Select(g => new RevenueBreakdownDto { Label = g.Key.ToString(), Revenue = g.Sum(x => x.FinalAmount) })
      .ToList();
    return BuildReport($"{new DateTime(year, month, 1):MMMM yyyy}", invoices, breakdown, "No invoice data found for selected month.");
  }

  public async Task<FinancialReportDto> GetYearlyReportAsync(int year) {
    var invoices = await _db.Invoices
      .Include(i => i.Items).ThenInclude(item => item.Part)
      .Where(i => i.Date.Year == year)
      .ToListAsync();
    var breakdown = invoices
      .GroupBy(i => i.Date.Month)
      .OrderBy(g => g.Key)
      .Select(g => new RevenueBreakdownDto { Label = new DateTime(year, g.Key, 1).ToString("MMM"), Revenue = g.Sum(x => x.FinalAmount) })
      .ToList();
    return BuildReport($"{year}", invoices, breakdown, "No invoice data found for selected year.");
  }

  private FinancialReportDto BuildReport(string period, List<Invoice> invoices, List<RevenueBreakdownDto> breakdown, string emptyMessage) {
    var hasData = invoices.Any();
    return new FinancialReportDto {
      Period = period,
      TotalRevenue = invoices.Sum(i => i.FinalAmount),
      TotalInvoices = invoices.Count,
      TotalDiscountsGiven = invoices.Sum(i => i.DiscountAmount),
      TotalCreditSales = invoices.Where(i => i.IsCredit).Sum(i => i.FinalAmount),
      HasData = hasData,
      Message = hasData ? "Report generated successfully." : emptyMessage,
      TopSellingParts = invoices.SelectMany(i => i.Items)
        .GroupBy(item => item.Part?.Name ?? "Unknown Part")
        .Select(g => new TopPartDto {
          PartName = g.Key,
          QuantitySold = g.Sum(x => x.Quantity),
          Revenue = g.Sum(x => x.SubTotal)
        })
        .OrderByDescending(x => x.QuantitySold)
        .Take(5).ToList(),
      RevenueBreakdown = breakdown
    };
  }
}
}
