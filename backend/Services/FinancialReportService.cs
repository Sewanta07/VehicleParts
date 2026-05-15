using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using VehicleParts.Data;
using VehicleParts.DTOs.Reports;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    /// <summary>
    /// Service for generating financial reports.
    /// </summary>
    public class FinancialReportService : IFinancialReportService
    {
        private readonly AppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly ILogger<FinancialReportService> _logger;

        public FinancialReportService(AppDbContext dbContext, IMapper mapper, ILogger<FinancialReportService> logger)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _logger = logger;
        }

        /// <inheritdoc />
        public async Task<FinancialReportDto> GenerateReportAsync(string type, DateTime? date, int? month, int? year)
        {
            try
            {
                var invoices = _dbContext.Invoices
                    .Include(i => i.Items)
                    .AsQueryable();

                DateTime startDate = DateTime.MinValue;
                DateTime endDate = DateTime.MinValue;
                string periodLabel = string.Empty;

                if (type == "daily" && date.HasValue)
                {
                    startDate = DateTime.SpecifyKind(date.Value.Date, DateTimeKind.Utc);
                    endDate = startDate.AddDays(1);
                    periodLabel = startDate.ToString("yyyy-MM-dd");
                    invoices = invoices.Where(i => i.CreatedAt >= startDate && i.CreatedAt < endDate);
                }
                else if (type == "monthly" && month.HasValue && year.HasValue)
                {
                    startDate = DateTime.SpecifyKind(new DateTime(year.Value, month.Value, 1), DateTimeKind.Utc);
                    endDate = startDate.AddMonths(1);
                    periodLabel = startDate.ToString("yyyy MMMM");
                    invoices = invoices.Where(i => i.CreatedAt >= startDate && i.CreatedAt < endDate);
                }
                else if (type == "yearly" && year.HasValue)
                {
                    startDate = DateTime.SpecifyKind(new DateTime(year.Value, 1, 1), DateTimeKind.Utc);
                    endDate = startDate.AddYears(1);
                    periodLabel = startDate.ToString("yyyy");
                    invoices = invoices.Where(i => i.CreatedAt >= startDate && i.CreatedAt < endDate);
                }
                else
                {
                    throw new ArgumentException("Invalid report parameters.");
                }

                var invoiceList = await invoices.ToListAsync();

                // Get purchase invoices for the same period
                var purchaseInvoices = _dbContext.PurchaseInvoices.AsQueryable();
                if (type == "daily") purchaseInvoices = purchaseInvoices.Where(p => p.Date >= startDate && p.Date < endDate);
                else if (type == "monthly") purchaseInvoices = purchaseInvoices.Where(p => p.Date >= startDate && p.Date < endDate);
                else if (type == "yearly") purchaseInvoices = purchaseInvoices.Where(p => p.Date >= startDate && p.Date < endDate);
                
                var purchaseList = await purchaseInvoices.ToListAsync();
                var totalPurchases = purchaseList.Sum(p => p.TotalAmount);

                var totalRevenue = invoiceList.Sum(i => i.FinalAmount);
                var totalInvoices = invoiceList.Count;
                var totalDiscount = invoiceList.Sum(i => i.DiscountAmount);

                // Calculate Profit: Revenue - Cost of Goods Sold (COGS)
                // COGS = Sum of (Item.UnitCost * Item.Quantity) for all items in invoiceList
                var totalCogs = invoiceList.SelectMany(i => i.Items).Sum(item => item.UnitCost * item.Quantity);
                var totalProfit = totalRevenue - totalCogs;

                // Top Selling Parts
                var partGroups = invoiceList
                    .SelectMany(i => i.Items)
                    .GroupBy(ii => ii.PartId)
                    .Select(g => new
                    {
                        PartId = g.Key,
                        QuantitySold = g.Sum(x => x.Quantity),
                        Revenue = g.Sum(x => x.Quantity * x.UnitPrice)
                    })
                    .OrderByDescending(x => x.QuantitySold)
                    .Take(5)
                    .ToList();

                var partIds = partGroups.Select(x => x.PartId).ToList();
                var partNames = await _dbContext.Parts
                    .Where(p => partIds.Contains(p.Id))
                    .ToDictionaryAsync(p => p.Id, p => p.Name);

                var topSellingParts = partGroups.Select(x => new TopPartDto
                {
                    PartName = partNames.ContainsKey(x.PartId) ? partNames[x.PartId] : "Unknown",
                    QuantitySold = x.QuantitySold,
                    Revenue = x.Revenue
                }).ToList();

                // Revenue Breakdown
                List<RevenueBreakdownDto> revenueBreakdown = new();
                if (type == "daily")
                {
                    revenueBreakdown = invoiceList
                        .GroupBy(i => i.CreatedAt.Hour)
                        .OrderBy(g => g.Key)
                        .Select(g => new RevenueBreakdownDto
                        {
                            Label = $"{g.Key:00}:00–{(g.Key + 1) % 24:00}:00",
                            Revenue = g.Sum(i => i.FinalAmount)
                        })
                        .ToList();
                }
                else if (type == "monthly")
                {
                    revenueBreakdown = invoiceList
                        .GroupBy(i => i.CreatedAt.Day)
                        .OrderBy(g => g.Key)
                        .Select(g => new RevenueBreakdownDto
                        {
                            Label = $"{startDate:MMM} {g.Key}",
                            Revenue = g.Sum(i => i.FinalAmount)
                        })
                        .ToList();
                }
                else if (type == "yearly")
                {
                    revenueBreakdown = invoiceList
                        .GroupBy(i => i.CreatedAt.Month)
                        .OrderBy(g => g.Key)
                        .Select(g => new RevenueBreakdownDto
                        {
                            Label = new DateTime(2000, g.Key, 1).ToString("MMMM"),
                            Revenue = g.Sum(i => i.FinalAmount)
                        })
                        .ToList();
                }

                return new FinancialReportDto
                {
                    Period = periodLabel,
                    TotalRevenue = totalRevenue,
                    TotalProfit = totalProfit,
                    TotalPurchases = totalPurchases,
                    TotalInvoices = totalInvoices,
                    TotalDiscountsGiven = totalDiscount,
                    TopSellingParts = topSellingParts,
                    RevenueBreakdown = revenueBreakdown
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating financial report");
                throw;
            }
        }

        public async Task<object> GenerateSummaryAsync()
        {
            var totalCustomers = await _dbContext.Customers.CountAsync();
            var totalSales = await _dbContext.Invoices.SumAsync(i => i.FinalAmount);
            var totalInvoices = await _dbContext.Invoices.CountAsync();
            var pendingPayments = await _dbContext.Invoices.Where(i => !i.IsPaid).SumAsync(i => i.FinalAmount);
            var lowStockItems = await _dbContext.Parts
                .Where(p => p.StockQuantity < Helpers.Constants.LOW_STOCK_THRESHOLD)
                .Select(p => new { p.Id, p.Name, p.Category, p.StockQuantity, sku = p.Id.ToString("D6") })
                .ToListAsync();

            return new
            {
                totalCustomers,
                totalSales,
                totalInvoices,
                pendingPayments,
                lowStockCount = lowStockItems.Count,
                lowStockItems
            };
        }
    }
}
