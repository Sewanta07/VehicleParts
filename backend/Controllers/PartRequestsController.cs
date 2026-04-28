using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VehicleParts.Data;
using VehicleParts.DTOs.PartRequests;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

/// <summary>Manages part requests from customers for unavailable parts.</summary>
[ApiController]
[Route("api/[controller]")]
[Route("api/part-requests")]
[Authorize]
public class PartRequestsController : ControllerBase
{
    private readonly AppDbContext _db;

    public PartRequestsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Creates a new part request from the logged-in customer.</summary>
    [HttpPost]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> Create([FromBody] CreatePartRequestDto dto)
    {
        try
        {
            var email = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Email == email);
            if (customer == null) return BadRequest(new { message = "Customer profile not found" });

            var request = new PartRequest
            {
                CustomerId = customer.Id,
                PartName = dto.PartName,
                Description = dto.Description,
                RequestedAt = DateTime.UtcNow,
                Status = "Pending"
            };

            await _db.PartRequests.AddAsync(request);
            await _db.SaveChangesAsync();
            return Created($"/api/part-requests/{request.Id}", request);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Returns part requests for the logged-in customer.</summary>
    [HttpGet("me")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> GetMyRequests()
    {
        try
        {
            var email = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Email == email);
            if (customer == null) return Ok(new List<PartRequestDto>());

            var requests = await _db.PartRequests
                .Where(pr => pr.CustomerId == customer.Id)
                .OrderByDescending(pr => pr.RequestedAt)
                .Select(pr => new PartRequestDto
                {
                    Id = pr.Id,
                    CustomerId = pr.CustomerId,
                    CustomerName = customer.FullName,
                    PartName = pr.PartName,
                    Description = pr.Description,
                    RequestedAt = pr.RequestedAt,
                    Status = pr.Status
                })
                .ToListAsync();
            return Ok(requests);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns all part requests for admin/staff review.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var requests = await _db.PartRequests
                .Include(pr => pr.Customer)
                .OrderByDescending(pr => pr.RequestedAt)
                .Select(pr => new PartRequestDto
                {
                    Id = pr.Id,
                    CustomerId = pr.CustomerId,
                    CustomerName = pr.Customer.FullName,
                    PartName = pr.PartName,
                    Description = pr.Description,
                    RequestedAt = pr.RequestedAt,
                    Status = pr.Status
                })
                .ToListAsync();
            return Ok(requests);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
