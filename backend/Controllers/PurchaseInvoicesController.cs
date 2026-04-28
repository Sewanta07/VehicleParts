using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VehicleParts.Data;
using VehicleParts.DTOs.Purchases;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

/// <summary>Manages purchase invoices from vendors including stock updates.</summary>
[ApiController]
[Route("api/[controller]")]
[Route("api/purchase-invoices")]
[Authorize(Roles = "Admin")]
public class PurchaseInvoicesController : ControllerBase
{
    private readonly AppDbContext _db;

    public PurchaseInvoicesController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Returns all purchase invoices with vendor info.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var data = await _db.PurchaseInvoices
                .Include(p => p.Vendor)
                .Include(p => p.Items).ThenInclude(i => i.Part)
                .OrderByDescending(p => p.Date)
                .ToListAsync();
            return Ok(data);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns a single purchase invoice with line items.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            var invoice = await _db.PurchaseInvoices
                .Include(p => p.Vendor)
                .Include(p => p.Items).ThenInclude(i => i.Part)
                .FirstOrDefaultAsync(p => p.Id == id);
            return invoice == null ? NotFound() : Ok(invoice);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Creates purchase invoice, stores line items, and updates part stock quantities.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePurchaseInvoiceDto dto)
    {
        try
        {
            if (dto.Items.Count == 0)
                return BadRequest(new { message = "Purchase items are required" });

            var vendor = await _db.Vendors.FirstOrDefaultAsync(v => v.Id == dto.VendorId);
            if (vendor == null)
                return BadRequest(new { message = "Vendor not found" });

            var claimId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0";
            var adminId = int.TryParse(claimId, out var parsed) ? parsed : 0;

            decimal total = 0;
            var invoiceItems = new List<PurchaseInvoiceItem>();

            foreach (var item in dto.Items)
            {
                var part = await _db.Parts.FirstOrDefaultAsync(p => p.Id == item.PartId);
                if (part == null)
                    return BadRequest(new { message = $"Part {item.PartId} not found" });

                part.StockQuantity += item.Quantity;
                part.UpdatedAt = DateTime.UtcNow;
                total += item.Quantity * item.UnitCost;

                invoiceItems.Add(new PurchaseInvoiceItem
                {
                    PartId = item.PartId,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitCost
                });
            }

            var invoice = new PurchaseInvoice
            {
                VendorId = dto.VendorId,
                AdminId = adminId,
                Date = DateTime.UtcNow,
                PurchaseDate = DateTime.UtcNow,
                TotalAmount = total,
                Notes = dto.Notes ?? string.Empty,
                Items = invoiceItems
            };

            await _db.PurchaseInvoices.AddAsync(invoice);
            await _db.SaveChangesAsync();

            return Created($"/api/purchaseinvoices/{invoice.Id}", invoice);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
