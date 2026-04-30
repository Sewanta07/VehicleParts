using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Services;
using VehicleParts.DTOs.Vendors;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class VendorsController : ControllerBase
{
    private readonly IVendorService _vendorService;

    public VendorsController(IVendorService vendorService)
    {
        _vendorService = vendorService;
    }

    /// <summary>Returns all vendors for admin management.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var vendors = await _vendorService.GetAllVendorsAsync();
            return Ok(vendors);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns a single vendor by id.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            var vendor = await _vendorService.GetVendorByIdAsync(id);
            return vendor == null ? NotFound() : Ok(vendor);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Creates a new vendor record.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVendorDto dto)
    {
        try
        {
            var vendor = await _vendorService.CreateVendorAsync(dto);
            return Created($"/api/vendors/{vendor.Id}", vendor);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Updates the specified vendor information.</summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateVendorDto dto)
    {
        try
        {
            var vendor = await _vendorService.UpdateVendorAsync(id, dto);
            if (vendor == null) return NotFound();
            return Ok(vendor);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Deletes a vendor record by id.</summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var success = await _vendorService.DeleteVendorAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
