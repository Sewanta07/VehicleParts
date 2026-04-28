using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.Invoices;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InvoicesController : ControllerBase
{
    private readonly AppDbContext _db;

    public InvoicesController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Returns all invoices for staff and admin users.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var invoices = await _db.Invoices.Include(i => i.Customer).Include(i => i.Items).ThenInclude(ii => ii.Part).OrderByDescending(i => i.Date).ToListAsync();
            return Ok(invoices);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns a single invoice with all items.</summary>
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            var invoice = await _db.Invoices.Include(i => i.Customer).Include(i => i.Items).ThenInclude(ii => ii.Part).FirstOrDefaultAsync(i => i.Id == id);
            return invoice == null ? NotFound() : Ok(invoice);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns all invoices linked to a customer id.</summary>
    [HttpGet("customer/{customerId}")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetByCustomer(int customerId)
    {
        try
        {
            var invoices = await _db.Invoices.Include(i => i.Items).ThenInclude(ii => ii.Part).Where(i => i.CustomerId == customerId).OrderByDescending(i => i.Date).ToListAsync();
            return Ok(invoices);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Creates sales invoice, updates stock, and applies loyalty discount.</summary>
    [HttpPost]
    [Authorize(Roles = "Staff")]
    public async Task<IActionResult> Create([FromBody] CreateInvoiceDto dto)
    {
        try
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Id == dto.CustomerId);
            if (customer == null) return NotFound(new { message = "Customer not found" });
            if (dto.Items == null || dto.Items.Count == 0) return BadRequest(new { message = "Invoice items are required" });

            decimal totalAmount = 0;
            var invoiceItems = new List<InvoiceItem>();
            foreach (var item in dto.Items)
            {
                var part = await _db.Parts.FirstOrDefaultAsync(p => p.Id == item.PartId);
                if (part == null) return BadRequest(new { message = $"Part {item.PartId} not found" });
                if (part.StockQuantity - item.Quantity < 0) return BadRequest(new { message = $"Insufficient stock for {part.Name}" });
                part.StockQuantity -= item.Quantity;
                part.UpdatedAt = DateTime.UtcNow;
                var subTotal = part.Price * item.Quantity;
                totalAmount += subTotal;
                invoiceItems.Add(new InvoiceItem { PartId = part.Id, Quantity = item.Quantity, UnitPrice = part.Price, SubTotal = subTotal });
            }

            var discountApplied = totalAmount > 5000;
            var discountAmount = discountApplied ? totalAmount * 0.10m : 0;
            var finalAmount = totalAmount - discountAmount;

            var invoice = new Invoice
            {
                CustomerId = dto.CustomerId,
                Date = DateTime.UtcNow,
                TotalAmount = totalAmount,
                DiscountApplied = discountApplied,
                DiscountAmount = discountAmount,
                FinalAmount = finalAmount,
                IsCredit = dto.IsCredit,
                IsPaid = !dto.IsCredit,
                CreatedByStaffId = dto.CreatedByStaffId,
                CreatedAt = DateTime.UtcNow,
                Items = invoiceItems
            };
            await _db.Invoices.AddAsync(invoice);

            if (dto.IsCredit)
            {
                customer.CreditBalance += finalAmount;
            }

            await _db.SaveChangesAsync();
            return Created($"/api/invoices/{invoice.Id}", invoice);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Marks invoice as paid and adjusts customer credit.</summary>
    [HttpPut("{id}/pay")]
    [Authorize(Roles = "Staff,Admin")]
    public async Task<IActionResult> MarkPaid(int id, [FromBody] MarkInvoicePaidDto dto)
    {
        try
        {
            var invoice = await _db.Invoices.Include(i => i.Customer).FirstOrDefaultAsync(i => i.Id == id);
            if (invoice == null) return NotFound();
            invoice.IsPaid = dto.IsPaid;
            if (dto.IsPaid && invoice.IsCredit && invoice.Customer != null)
            {
                invoice.Customer.CreditBalance = Math.Max(0, invoice.Customer.CreditBalance - invoice.FinalAmount);
            }
            await _db.SaveChangesAsync();
            return Ok(invoice);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
