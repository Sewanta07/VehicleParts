using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VehicleParts.Data;
using VehicleParts.DTOs.Reviews;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

/// <summary>Manages customer reviews and ratings.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ReviewsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Submits a new review from the logged-in customer.</summary>
    [HttpPost]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> Create([FromBody] CreateReviewDto dto)
    {
        try
        {
            if (dto.Rating < 1 || dto.Rating > 5)
                return BadRequest(new { message = "Rating must be between 1 and 5" });
            if (string.IsNullOrWhiteSpace(dto.Comment))
                return BadRequest(new { message = "Review comment is required" });

            var customer = await ResolveCustomerFromClaimsAsync();
            if (customer == null) return BadRequest(new { message = "Customer profile not found" });

            var review = new Review
            {
                CustomerId = customer.Id,
                Rating = dto.Rating,
                Comment = dto.Comment.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            await _db.Reviews.AddAsync(review);
            await _db.SaveChangesAsync();
            return Created($"/api/reviews/{review.Id}", review);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Returns all reviews (public endpoint for authenticated users).</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var reviews = await _db.Reviews
                .Include(r => r.Customer)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReviewDto
                {
                    Id = r.Id,
                    CustomerId = r.CustomerId,
                    CustomerName = r.Customer.FullName,
                    Rating = r.Rating,
                    Comment = r.Comment,
                    CreatedAt = r.CreatedAt
                })
                .ToListAsync();
            return Ok(reviews);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    private async Task<Customer?> ResolveCustomerFromClaimsAsync()
    {
        var customerIdClaim = User.FindFirstValue("customerId");
        if (int.TryParse(customerIdClaim, out var customerId))
        {
            return await _db.Customers.FirstOrDefaultAsync(c => c.Id == customerId);
        }

        var email = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
        var normalizedEmail = email.Trim().ToLower();
        return await _db.Customers.FirstOrDefaultAsync(c => c.Email.ToLower() == normalizedEmail);
    }
}
