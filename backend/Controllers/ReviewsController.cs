using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using VehicleParts.DTOs.Reviews;
using VehicleParts.Models;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Controllers;

/// <summary>Manages customer reviews and ratings.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReviewsController : ControllerBase
{
    private readonly IReviewService _reviewService;

    public ReviewsController(IReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    /// <summary>Submits a new review from the logged-in customer.</summary>
    [HttpPost]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> Create([FromBody] CreateReviewDto dto)
    {
        try
        {
            var customerId = ResolveCustomerFromClaims();
            if (!customerId.HasValue) return BadRequest(new { message = "Customer profile not found" });

            var review = await _reviewService.CreateAsync(dto, customerId.Value);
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
            var reviews = await _reviewService.GetAllAsync();
            return Ok(reviews);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Toggles review visibility (Admin only).</summary>
    [HttpPut("{id}/visibility")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ToggleVisibility(int id)
    {
        try
        {
            var review = await _reviewService.ToggleVisibilityAsync(id);
            if (review == null) return NotFound(new { message = "Review not found" });
            return Ok(review);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Deletes a review (Admin only).</summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var result = await _reviewService.DeleteAsync(id);
            if (!result) return NotFound(new { message = "Review not found" });
            return Ok(new { message = "Review deleted successfully" });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private int? ResolveCustomerFromClaims()
    {
        var customerIdClaim = User.FindFirstValue("customerId");
        if (int.TryParse(customerIdClaim, out var customerId))
        {
            return customerId;
        }
        return null;
    }
}
