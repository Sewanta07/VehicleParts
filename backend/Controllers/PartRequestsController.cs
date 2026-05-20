using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using VehicleParts.DTOs.PartRequests;
using VehicleParts.Models;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Controllers;

/// <summary>Manages part requests from customers for unavailable parts.</summary>
[ApiController]
[Route("api/[controller]")]
[Route("api/part-requests")]
[Authorize]
public class PartRequestsController : ControllerBase
{
    private readonly IPartRequestService _partRequestService;

    public PartRequestsController(IPartRequestService partRequestService)
    {
        _partRequestService = partRequestService;
    }

    /// <summary>Creates a new part request from the logged-in customer.</summary>
    [HttpPost]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> Create([FromBody] CreatePartRequestDto dto)
    {
        try
        {
            var customerId = ResolveCustomerFromClaims();
            if (!customerId.HasValue) return BadRequest(new { message = "Customer profile not found" });

            var request = await _partRequestService.CreateAsync(dto, customerId.Value);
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
            var customerId = ResolveCustomerFromClaims();
            if (!customerId.HasValue) return Ok(new List<PartRequestDto>());

            var requests = await _partRequestService.GetByCustomerIdAsync(customerId.Value);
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
            var requests = await _partRequestService.GetAllAsync();
            return Ok(requests);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Updates part request status (Admin/Staff only).</summary>
    [HttpPut("{id}/status")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdatePartRequestStatusDto dto)
    {
        try
        {
            var result = await _partRequestService.UpdateStatusAsync(id, dto);
            return Ok(result);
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

