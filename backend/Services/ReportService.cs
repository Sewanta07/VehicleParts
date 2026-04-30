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
    return BuildReport($"{date:dd MMM yyyy}", invoices);
  }

  public async Task<FinancialReportDto> GetMonthlyReportAsync(int year, int month) {
    var invoices = await _db.Invoices
      .Include(i => i.Items).ThenInclude(item => item.Part)
      .Where(i => i.Date.Year == year && i.Date.Month == month)
      .ToListAsync();
    return BuildReport($"{new DateTime(year, month, 1):MMMM yyyy}", invoices);
  }

  public async Task<FinancialReportDto> GetYearlyReportAsync(int year) {
    var invoices = await _db.Invoices
      .Include(i => i.Items).ThenInclude(item => item.Part)
      .Where(i => i.Date.Year == year)
      .ToListAsync();
    return BuildReport($"{year}", invoices);
  }

  private FinancialReportDto BuildReport(string period, List<Invoice> invoices) {
    return new FinancialReportDto {
      Period = period,
      TotalRevenue = invoices.Sum(i => i.FinalAmount),
      TotalInvoices = invoices.Count,
      TotalDiscountsGiven = invoices.Sum(i => i.DiscountAmount),
      TotalCreditSales = invoices.Where(i => i.IsCredit).Sum(i => i.FinalAmount),
      TopSellingParts = invoices.SelectMany(i => i.Items)
        .GroupBy(item => item.Part.Name)
        .Select(g => new TopPartDto { PartName = g.Key, QuantitySold = g.Sum(x => x.Quantity) })
        .OrderByDescending(x => x.QuantitySold)
        .Take(5).ToList()
    };
  }
}
}
