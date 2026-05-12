using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;
using VehicleParts.DTOs.Purchases;
using VehicleParts.Services;

namespace VehicleParts.Controllers;

/// <summary>Manages purchase invoices from vendors including stock updates.</summary>
[ApiController]
[Route("api/[controller]")]
[Route("api/purchase-invoices")]
[Authorize(Roles = "Admin")]
public class PurchaseInvoicesController : ControllerBase
{
    private readonly IPurchaseInvoiceService _purchaseInvoiceService;

    public PurchaseInvoicesController(IPurchaseInvoiceService purchaseInvoiceService)
    {
        _purchaseInvoiceService = purchaseInvoiceService;
    }

    /// <summary>Returns all purchase invoices with vendor info.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var data = await _purchaseInvoiceService.GetAllAsync();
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
            var invoice = await _purchaseInvoiceService.GetByIdAsync(id);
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
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var claimId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0";
            var adminId = int.TryParse(claimId, out var parsed) ? parsed : 0;
            if (adminId <= 0)
            {
                return Unauthorized(new { message = "Invalid admin user token." });
            }

            var invoice = await _purchaseInvoiceService.CreateAsync(dto, adminId);
            return Created($"/api/purchase-invoices/{invoice.Id}", invoice);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
