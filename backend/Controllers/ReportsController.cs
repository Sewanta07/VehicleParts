using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;

namespace VehicleParts.Controllers;

/// <summary>Financial and customer report endpoints for admin and staff.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ReportsController(AppDbContext db)
    {
        _db = db;
    }

    // ==================== FINANCIAL REPORTS (F1 - Admin) ====================

    /// <summary>Returns financial report based on type (daily/monthly/yearly).</summary>
    [HttpGet("financial")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Financial([FromQuery] string type, [FromQuery] DateTime? date, [FromQuery] int? year, [FromQuery] int? month)
    {
        try
        {
            DateTime start, end;
            string period;
            string normalizedType;

            switch (type?.ToLower())
            {
                case "daily":
                    var d = date ?? DateTime.UtcNow;
                    start = d.Date;
                    end = start.AddDays(1);
                    period = start.ToString("yyyy-MM-dd");
                    normalizedType = "daily";
                    break;
                case "monthly":
                    var y = year ?? DateTime.UtcNow.Year;
                    var m = month ?? DateTime.UtcNow.Month;
                    start = new DateTime(y, m, 1, 0, 0, 0, DateTimeKind.Utc);
                    end = start.AddMonths(1);
                    period = start.ToString("MMMM yyyy");
                    normalizedType = "monthly";
                    break;
                case "yearly":
                    var yr = year ?? DateTime.UtcNow.Year;
                    start = new DateTime(yr, 1, 1, 0, 0, 0, DateTimeKind.Utc);
                    end = start.AddYears(1);
                    period = yr.ToString();
                    normalizedType = "yearly";
                    break;
                default:
                    return BadRequest(new { message = "Type must be 'daily', 'monthly', or 'yearly'" });
            }

            return Ok(await BuildReport(start, end, period, normalizedType));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns daily revenue summary and top selling parts.</summary>
    [HttpGet("daily")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Daily([FromQuery] DateTime date)
    {
        try
        {
            var start = date.Date;
            var end = start.AddDays(1);
            return Ok(await BuildReport(start, end, start.ToString("yyyy-MM-dd"), "daily"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns monthly revenue summary and top selling parts.</summary>
    [HttpGet("monthly")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Monthly([FromQuery] int year, [FromQuery] int month)
    {
        try
        {
            var start = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
            var end = start.AddMonths(1);
            return Ok(await BuildReport(start, end, start.ToString("MMMM yyyy"), "monthly"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns yearly summary with month by month breakdown.</summary>
    [HttpGet("yearly")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Yearly([FromQuery] int year)
    {
        try
        {
            var start = new DateTime(year, 1, 1, 0, 0, 0, DateTimeKind.Utc);
            var end = start.AddYears(1);
            return Ok(await BuildReport(start, end, year.ToString(), "yearly"));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns Milestone 1 dashboard summary.</summary>
    [HttpGet("summary")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Summary()
    {
        try
        {
            var totalCustomers = await _db.Customers.CountAsync();
            var totalSales = await _db.Invoices.SumAsync(i => i.FinalAmount);
            var lowStockItems = await _db.Parts
                .Where(p => p.StockQuantity < 10)
                .OrderBy(p => p.StockQuantity)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.StockQuantity,
                    p.Price
                })
                .ToListAsync();

            return Ok(new
            {
                totalCustomers,
                totalSales,
                lowStockCount = lowStockItems.Count,
                lowStockItems
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // ==================== CUSTOMER REPORTS (F9 - Staff) ====================

    /// <summary>Returns customer reports: regulars, highSpenders, or pendingCredits.</summary>
    [HttpGet("customers")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> CustomerReports([FromQuery] string type)
    {
        try
        {
            switch (type?.ToLower())
            {
                case "regulars":
                    return Ok(await GetRegularCustomers());
                case "highspenders":
                    return Ok(await GetHighSpenders());
                case "pendingcredits":
                    return Ok(await GetPendingCredits());
                default:
                    return BadRequest(new { message = "Type must be 'regulars', 'highSpenders', or 'pendingCredits'" });
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns customers with 5 or more purchases.</summary>
    private async Task<object> GetRegularCustomers()
    {
        var invoiceCounts = await _db.Invoices
            .GroupBy(i => i.CustomerId)
            .Where(g => g.Count() >= 5)
            .Select(g => new { CustomerId = g.Key, InvoiceCount = g.Count(), TotalSpent = g.Sum(i => i.FinalAmount) })
            .ToListAsync();

        var customerIds = invoiceCounts.Select(ic => ic.CustomerId).ToList();
        var customers = await _db.Customers.Where(c => customerIds.Contains(c.Id)).ToListAsync();

        return customers.Select(c =>
        {
            var stats = invoiceCounts.First(ic => ic.CustomerId == c.Id);
            return new
            {
                c.Id,
                c.FullName,
                c.Email,
                c.Phone,
                c.CreditBalance,
                stats.InvoiceCount,
                stats.TotalSpent
            };
        }).ToList();
    }

    /// <summary>Returns top 10 customers by total spending.</summary>
    private async Task<object> GetHighSpenders()
    {
        var topSpenders = await _db.Invoices
            .GroupBy(i => i.CustomerId)
            .Select(g => new { CustomerId = g.Key, TotalSpent = g.Sum(i => i.FinalAmount), InvoiceCount = g.Count() })
            .OrderByDescending(x => x.TotalSpent)
            .Take(10)
            .ToListAsync();

        var customerIds = topSpenders.Select(ts => ts.CustomerId).ToList();
        var customers = await _db.Customers.Where(c => customerIds.Contains(c.Id)).ToListAsync();

        return topSpenders.Select(ts =>
        {
            var customer = customers.FirstOrDefault(c => c.Id == ts.CustomerId);
            return new
            {
                ts.CustomerId,
                FullName = customer?.FullName ?? "Unknown",
                Email = customer?.Email ?? "",
                Phone = customer?.Phone ?? "",
                CreditBalance = customer?.CreditBalance ?? 0,
                ts.TotalSpent,
                ts.InvoiceCount
            };
        }).ToList();
    }

    /// <summary>Returns customers with outstanding credit balance.</summary>
    private async Task<object> GetPendingCredits()
    {
        return await _db.Customers
            .Where(c => c.CreditBalance > 0)
            .OrderByDescending(c => c.CreditBalance)
            .Select(c => new
            {
                c.Id,
                c.FullName,
                c.Email,
                c.Phone,
                c.CreditBalance,
                InvoiceCount = _db.Invoices.Count(i => i.CustomerId == c.Id)
            })
            .ToListAsync();
    }

    /// <summary>Builds financial report data for a given date range.</summary>
    private async Task<object> BuildReport(DateTime start, DateTime end, string period, string type)
    {
        var invoices = await _db.Invoices.Where(i => i.Date >= start && i.Date < end).ToListAsync();
        var invoiceIds = invoices.Select(i => i.Id).ToList();
        var items = await _db.InvoiceItems.Include(ii => ii.Part).Where(ii => invoiceIds.Contains(ii.InvoiceId)).ToListAsync();
        var topParts = items.GroupBy(i => new { i.PartId, PartName = i.Part.Name })
            .Select(g => new { partName = g.Key.PartName, quantitySold = g.Sum(x => x.Quantity), revenue = g.Sum(x => x.SubTotal) })
            .OrderByDescending(x => x.quantitySold).Take(5).ToList();

        List<object> breakdown;
        if (type == "daily")
        {
            breakdown = invoices
                .GroupBy(i => i.Date.Hour)
                .Select(g => new { label = $"{g.Key:00}:00", amount = g.Sum(x => x.FinalAmount) })
                .OrderBy(x => x.label)
                .Cast<object>()
                .ToList();
        }
        else if (type == "monthly")
        {
            breakdown = invoices
                .GroupBy(i => i.Date.Day)
                .Select(g => new { label = $"Day {g.Key}", amount = g.Sum(x => x.FinalAmount) })
                .OrderBy(x => x.label)
                .Cast<object>()
                .ToList();
        }
        else
        {
            breakdown = invoices
                .GroupBy(i => i.Date.Month)
                .Select(g => new { label = new DateTime(start.Year, g.Key, 1).ToString("MMM"), amount = g.Sum(x => x.FinalAmount) })
                .OrderBy(x => x.label)
                .Cast<object>()
                .ToList();
        }

        return new
        {
            type,
            period,
            totalRevenue = invoices.Sum(i => i.FinalAmount),
            totalInvoices = invoices.Count,
            totalDiscount = invoices.Sum(i => i.DiscountAmount),
            topSellingParts = topParts,
            revenueBreakdown = breakdown
        };
    }
}
