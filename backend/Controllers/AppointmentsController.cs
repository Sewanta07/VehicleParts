using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VehicleParts.Data;
using VehicleParts.DTOs.Appointments;
using VehicleParts.Models;

namespace VehicleParts.Controllers;

/// <summary>Manages service appointments for customers.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppointmentsController : ControllerBase
{
    private readonly AppDbContext _db;

    public AppointmentsController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>Returns all appointments for admin and staff users.</summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Staff")]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var data = await _db.Appointments
                .Include(a => a.Customer)
                .OrderByDescending(a => a.AppointmentDate)
                .ToListAsync();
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
            var customer = await ResolveCustomerFromClaimsAsync();
            if (customer == null) return Ok(new List<Appointment>());

            var data = await _db.Appointments
                .Where(a => a.CustomerId == customer.Id)
                .OrderByDescending(a => a.AppointmentDate)
                .ToListAsync();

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
            var customer = await ResolveCustomerFromClaimsAsync();
            if (customer == null) return BadRequest(new { message = "Customer profile not found" });

            // Validate appointment date is in the future
            if (dto.AppointmentDate <= DateTime.UtcNow)
                return BadRequest(new { message = "Appointment date must be in the future" });
            if (string.IsNullOrWhiteSpace(dto.ServiceType))
                return BadRequest(new { message = "Service type is required" });

            var appointment = new Appointment
            {
                CustomerId = customer.Id,
                AppointmentDate = dto.AppointmentDate,
                ServiceType = dto.ServiceType.Trim(),
                Notes = dto.Notes?.Trim() ?? string.Empty,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            await _db.Appointments.AddAsync(appointment);
            await _db.SaveChangesAsync();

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
            var appointment = await _db.Appointments.FirstOrDefaultAsync(a => a.Id == id);
            if (appointment == null) return NotFound(new { message = "Appointment not found" });

            // If customer, verify they own this appointment
            var role = User.FindFirstValue(ClaimTypes.Role) ?? "";
            if (role == "Customer")
            {
                var customer = await ResolveCustomerFromClaimsAsync();
                if (customer == null || appointment.CustomerId != customer.Id)
                    return Forbid();
            }

            if (appointment.Status == "Cancelled")
                return BadRequest(new { message = "Appointment is already cancelled" });

            if (appointment.Status == "Completed")
                return BadRequest(new { message = "Cannot cancel a completed appointment" });

            appointment.Status = "Cancelled";
            await _db.SaveChangesAsync();
            return Ok(appointment);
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
