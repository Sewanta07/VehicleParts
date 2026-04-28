using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.Parts;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PartsController : ControllerBase
{
    private readonly AppDbContext _db;

    public PartsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Returns all parts for admin and staff users.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var parts = await _db.Parts.Include(p => p.Vendor).OrderBy(p => p.Name).ToListAsync();
            return Ok(parts);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns a single part by id.</summary>
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            var part = await _db.Parts.Include(p => p.Vendor).FirstOrDefaultAsync(p => p.Id == id);
            return part == null ? NotFound() : Ok(part);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns all parts with stock below 10 units.</summary>
    [HttpGet("low-stock")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetLowStock()
    {
        try
        {
            var parts = await _db.Parts.Include(p => p.Vendor).Where(p => p.StockQuantity < 10).ToListAsync();
            return Ok(parts);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Creates a new part for inventory catalog.</summary>
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreatePartDto dto)
    {
        try
        {
            var part = new Part
            {
                Name = dto.Name,
                Description = dto.Description,
                Category = dto.Category,
                Price = dto.Price,
                StockQuantity = dto.StockQuantity,
                VendorId = dto.VendorId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            await _db.Parts.AddAsync(part);
            await _db.SaveChangesAsync();
            return Created($"/api/parts/{part.Id}", part);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Updates existing part information.</summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePartDto dto)
    {
        try
        {
            var part = await _db.Parts.FirstOrDefaultAsync(p => p.Id == id);
            if (part == null) return NotFound();
            part.Name = dto.Name;
            part.Description = dto.Description;
            part.Category = dto.Category;
            part.Price = dto.Price;
            part.StockQuantity = dto.StockQuantity;
            part.VendorId = dto.VendorId;
            part.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return Ok(part);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Deletes the selected part record.</summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var part = await _db.Parts.FirstOrDefaultAsync(p => p.Id == id);
            if (part == null) return NotFound();
            _db.Parts.Remove(part);
            await _db.SaveChangesAsync();
            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
