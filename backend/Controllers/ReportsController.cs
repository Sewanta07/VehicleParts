using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;

namespace VehicleParts.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ReportsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ReportsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Returns daily revenue summary and top selling parts.</summary>
    [HttpGet("daily")]
    public async Task<IActionResult> Daily([FromQuery] DateTime date)
    {
        try
        {
            var start = date.Date;
            var end = start.AddDays(1);
            return Ok(await BuildReport(start, end, start.ToString("yyyy-MM-dd"), false));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns monthly revenue summary and top selling parts.</summary>
    [HttpGet("monthly")]
    public async Task<IActionResult> Monthly([FromQuery] int year, [FromQuery] int month)
    {
        try
        {
            var start = new DateTime(year, month, 1);
            var end = start.AddMonths(1);
            return Ok(await BuildReport(start, end, start.ToString("MMMM yyyy"), false));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns yearly summary with month by month breakdown.</summary>
    [HttpGet("yearly")]
    public async Task<IActionResult> Yearly([FromQuery] int year)
    {
        try
        {
            var start = new DateTime(year, 1, 1);
            var end = start.AddYears(1);
            return Ok(await BuildReport(start, end, year.ToString(), true));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    private async Task<object> BuildReport(DateTime start, DateTime end, string period, bool withBreakdown)
    {
        var invoices = await _db.Invoices.Where(i => i.Date >= start && i.Date < end).ToListAsync();
        var invoiceIds = invoices.Select(i => i.Id).ToList();
        var items = await _db.InvoiceItems.Include(ii => ii.Part).Where(ii => invoiceIds.Contains(ii.InvoiceId)).ToListAsync();
        var topParts = items.GroupBy(i => new { i.PartId, PartName = i.Part.Name })
            .Select(g => new { partName = g.Key.PartName, quantitySold = g.Sum(x => x.Quantity), revenue = g.Sum(x => x.SubTotal) })
            .OrderByDescending(x => x.quantitySold).Take(5).ToList();

        var breakdown = new List<object>();
        if (withBreakdown)
        {
            breakdown = invoices.GroupBy(i => i.Date.Month).Select(g => new
            {
                label = new DateTime(start.Year, g.Key, 1).ToString("MMM"),
                revenue = g.Sum(x => x.FinalAmount)
            }).OrderBy(x => x.label).Cast<object>().ToList();
        }

        return new
        {
            period,
            totalRevenue = invoices.Sum(i => i.FinalAmount),
            totalInvoices = invoices.Count,
            totalDiscountsGiven = invoices.Sum(i => i.DiscountAmount),
            totalCreditSales = invoices.Where(i => i.IsCredit).Sum(i => i.FinalAmount),
            topSellingParts = topParts,
            revenueBreakdown = breakdown
        };
    }
}
