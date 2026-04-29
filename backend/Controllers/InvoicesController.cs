using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text;
using VehicleParts.Data;
using VehicleParts.DTOs.Invoices;
using VehicleParts.Models;
using VehicleParts.Services;

namespace VehicleParts.Controllers;

/// <summary>Manages sales invoices including creation, listing, and email sending.</summary>
[ApiController]
[Route("api/[controller]")]
[Route("api/sales-invoices")]
[Route("api/sales")]
[Authorize]
public class InvoicesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IEmailService _emailService;

    public InvoicesController(AppDbContext db, IEmailService emailService)
    {
        _db = db;
        _emailService = emailService;
    }

    /// <summary>Returns all invoices for staff and admin users.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var invoices = await _db.Invoices
                .Include(i => i.Customer)
                .Include(i => i.Items).ThenInclude(ii => ii.Part)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
            return Ok(invoices.Select(MapInvoice).ToList());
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
            var invoice = await _db.Invoices
                .Include(i => i.Customer)
                .Include(i => i.Items).ThenInclude(ii => ii.Part)
                .FirstOrDefaultAsync(i => i.Id == id);
            return invoice == null ? NotFound() : Ok(MapInvoice(invoice));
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
            var invoices = await _db.Invoices
                .Include(i => i.Items).ThenInclude(ii => ii.Part)
                .Where(i => i.CustomerId == customerId)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
            return Ok(invoices.Select(MapInvoice).ToList());
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Creates sales invoice, updates stock, applies loyalty discount, and triggers low-stock notifications.</summary>
    [HttpPost]
    [Authorize(Roles = "Staff,Admin")]
    public async Task<IActionResult> Create([FromBody] CreateInvoiceDto dto)
    {
        await using var transaction = await _db.Database.BeginTransactionAsync();
        try
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Id == dto.CustomerId);
            if (customer == null) return NotFound(new { message = "Customer not found" });
            if (dto.Items == null || dto.Items.Count == 0) return BadRequest(new { message = "Invoice items are required" });

            decimal totalAmount = 0;
            var invoiceItems = new List<InvoiceItem>();
            var lowStockParts = new List<Part>();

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

                // F15: Track parts that fall below low-stock threshold
                if (part.StockQuantity < 10)
                {
                    lowStockParts.Add(part);
                }
            }

            // F16: Loyalty discount - 10% when subtotal > 5000
            var discountApplied = totalAmount > 5000;
            var discountAmount = discountApplied ? totalAmount * 0.10m : 0;
            var finalAmount = totalAmount - discountAmount;

            var claimId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0";
            var createdByStaffId = int.TryParse(claimId, out var parsedId) ? parsedId : dto.CreatedByStaffId;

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
                EmailSent = false,
                CreatedByStaffId = createdByStaffId,
                CreatedAt = DateTime.UtcNow,
                Items = invoiceItems
            };
            await _db.Invoices.AddAsync(invoice);

            if (dto.IsCredit)
            {
                customer.CreditBalance += finalAmount;
            }

            // F15: Create low-stock notifications for admin
            foreach (var part in lowStockParts)
            {
                _db.Notifications.Add(new Notification
                {
                    Type = "LowStock",
                    Message = $"Part '{part.Name}' has only {part.StockQuantity} units left in stock.",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow,
                    TargetRole = "Admin"
                });
            }

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();
            return Created($"/api/invoices/{invoice.Id}", MapInvoice(invoice));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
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
            return Ok(MapInvoice(invoice));
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Marks invoice as paid using PATCH endpoint alias.</summary>
    [HttpPatch("{id}/mark-paid")]
    [Authorize(Roles = "Staff,Admin")]
    public async Task<IActionResult> MarkPaidPatch(int id)
    {
        return await MarkPaid(id, new MarkInvoicePaidDto { IsPaid = true });
    }

    /// <summary>Sends invoice summary via email to the customer (F11).</summary>
    [HttpPost("{id}/send-email")]
    [Authorize(Roles = "Staff,Admin")]
    public async Task<IActionResult> SendEmail(int id)
    {
        try
        {
            var invoice = await _db.Invoices
                .Include(i => i.Customer)
                .Include(i => i.Items).ThenInclude(ii => ii.Part)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (invoice == null) return NotFound(new { message = "Invoice not found" });
            if (invoice.Customer == null) return BadRequest(new { message = "Customer not found" });
            if (invoice.EmailSent) return BadRequest(new { message = "Invoice email already sent." });

            // Build HTML email body
            var itemsHtml = new StringBuilder();
            itemsHtml.Append("<table style='width:100%;border-collapse:collapse;'>");
            itemsHtml.Append("<tr style='background:#1e293b;color:white;'><th style='padding:8px;text-align:left;'>Part</th><th style='padding:8px;'>Qty</th><th style='padding:8px;'>Unit Price</th><th style='padding:8px;'>Subtotal</th></tr>");
            foreach (var item in invoice.Items)
            {
                itemsHtml.Append($"<tr style='border-bottom:1px solid #e2e8f0;'><td style='padding:8px;'>{item.Part?.Name ?? "N/A"}</td><td style='padding:8px;text-align:center;'>{item.Quantity}</td><td style='padding:8px;text-align:right;'>Rs. {item.UnitPrice:N2}</td><td style='padding:8px;text-align:right;'>Rs. {item.SubTotal:N2}</td></tr>");
            }
            itemsHtml.Append("</table>");

            var htmlBody = $@"
            <div style='font-family:Arial,sans-serif;max-width:600px;margin:auto;'>
                <h2 style='color:#1e293b;'>Invoice #{invoice.Id}</h2>
                <p>Dear {invoice.Customer.FullName},</p>
                <p>Thank you for your purchase. Here is your invoice summary:</p>
                {itemsHtml}
                <div style='margin-top:16px;padding:12px;background:#f1f5f9;border-radius:8px;'>
                    <p><strong>Subtotal:</strong> Rs. {invoice.TotalAmount:N2}</p>
                    {(invoice.DiscountApplied ? $"<p><strong>Discount (10%):</strong> -Rs. {invoice.DiscountAmount:N2}</p>" : "")}
                    <p style='font-size:18px;'><strong>Total: Rs. {invoice.FinalAmount:N2}</strong></p>
                    <p><strong>Status:</strong> {(invoice.IsPaid ? "Paid" : "Unpaid (Credit)")}</p>
                </div>
                <p style='margin-top:16px;color:#64748b;'>Vehicle Parts System</p>
            </div>";

            await _emailService.SendEmailAsync(
                invoice.Customer.Email,
                invoice.Customer.FullName,
                $"Invoice #{invoice.Id} - Vehicle Parts System",
                htmlBody);

            invoice.EmailSent = true;
            await _db.SaveChangesAsync();

            return Ok(new { message = "Invoice email sent successfully", invoiceId = invoice.Id });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Failed to send email: {ex.Message}" });
        }
    }

    private static InvoiceDto MapInvoice(Invoice invoice)
    {
        return new InvoiceDto
        {
            Id = invoice.Id,
            CustomerId = invoice.CustomerId,
            CustomerName = invoice.Customer?.FullName ?? string.Empty,
            CustomerEmail = invoice.Customer?.Email ?? string.Empty,
            Date = invoice.Date,
            TotalAmount = invoice.TotalAmount,
            DiscountApplied = invoice.DiscountApplied,
            DiscountAmount = invoice.DiscountAmount,
            FinalAmount = invoice.FinalAmount,
            IsCredit = invoice.IsCredit,
            IsPaid = invoice.IsPaid,
            EmailSent = invoice.EmailSent,
            CreatedByStaffId = invoice.CreatedByStaffId,
            CreatedAt = invoice.CreatedAt,
            Items = invoice.Items.Select(it => new InvoiceItemDto
            {
                Id = it.Id,
                PartId = it.PartId,
                PartName = it.Part?.Name ?? string.Empty,
                Quantity = it.Quantity,
                UnitPrice = it.UnitPrice,
                SubTotal = it.SubTotal
            }).ToList()
        };
    }
}
