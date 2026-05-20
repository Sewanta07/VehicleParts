using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using VehicleParts.DTOs.Appointments;
using VehicleParts.Models;
using VehicleParts.Services;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Controllers;

/// <summary>Manages service appointments for the customers.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _appointmentService;
    private readonly CustomerService _customerService;

    public AppointmentsController(IAppointmentService appointmentService, CustomerService customerService)
    {
        _appointmentService = appointmentService;
        _customerService = customerService;
    }

    /// <summary>Returns all appointments for admin and staff users.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var data = await _appointmentService.GetAllAsync();
            return Ok(data);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Returns appointments for the logged-in customer.</summary>
    [HttpGet("my")]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> GetMyAppointments()
    {
        try
        {
            var customerId = ResolveCustomerFromClaims();
            if (!customerId.HasValue) return Ok(new List<Appointment>());

            var data = await _appointmentService.GetByCustomerIdAsync(customerId.Value);
            return Ok(data);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    /// <summary>Creates a new appointment for the logged-in customer.</summary>
    [HttpPost]
    [Authorize(Roles = "Customer")]
    public async Task<IActionResult> Create([FromBody] CreateAppointmentDto dto)
    {
        try
        {
            var customerId = ResolveCustomerFromClaims();
            if (!customerId.HasValue) return BadRequest(new { message = "Customer profile not found" });

            var appointment = await _appointmentService.CreateAsync(dto, customerId.Value);
            return Created($"/api/appointments/{appointment.Id}", appointment);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Cancels an appointment (Customer can cancel their own).</summary>
    [HttpPut("{id}/cancel")]
    [Authorize(Roles = "Customer,Admin,Staff")]
    public async Task<IActionResult> Cancel(int id)
    {
        try
        {
            var role = User.FindFirstValue(ClaimTypes.Role) ?? "";
            int? customerId = null;
            
            if (role == "Customer")
            {
                customerId = ResolveCustomerFromClaims();
            }

            var appointment = await _appointmentService.CancelAsync(id, customerId);
            return Ok(appointment);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Updates appointment status (Admin/Staff only).</summary>
    [HttpPut("{id}/status")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        try
        {
            var appointment = await _appointmentService.UpdateStatusAsync(id, status);
            return Ok(appointment);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Adds remarks to an appointment (Admin/Staff only).</summary>
    [HttpPut("{id}/remarks")]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> AddRemarks(int id, [FromBody] string remarks)
    {
        try
        {
            var appointment = await _appointmentService.AddRemarksAsync(id, remarks);
            return Ok(appointment);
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

