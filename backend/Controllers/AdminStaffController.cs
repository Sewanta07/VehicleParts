using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VehicleParts.DTOs.Auth;
using VehicleParts.Models;
using VehicleParts.Services;

namespace VehicleParts.Controllers
{
    /// <summary>
    /// Admin endpoints for staff registration and management for the project.
    /// </summary>
    [ApiController]
    [Route("api/admin/staff")]
    [Authorize(Roles = "Admin")]
    public class AdminStaffController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AdminStaffController(IAuthService authService)
        {
            _authService = authService;
        }

        /// <summary>
        /// Registers a new staff members.
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> RegisterStaff([FromBody] RegisterDto dto)
        {
            dto.Role = UserRole.Staff;
            var staff = await _authService.CreateStaffAsync(dto);
            return Created($"/api/admin/staff/{staff?.Id}", staff);
        }

        /// <summary>
        /// Returns all staff users.
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAllStaff()
        {
            return Ok(await _authService.GetAllStaffAsync());
        }

        /// <summary>
        /// Returns single staff by id.
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetStaffById(int id)
        {
            var all = await _authService.GetAllStaffAsync();
            var staff = all.FirstOrDefault(s => s.Id == id);
            return staff == null ? NotFound() : Ok(staff);
        }

        /// <summary>
        /// Updates staff role.
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateStaff(int id, [FromBody] string role)
        {
            if (!Enum.TryParse<UserRole>(role, out var parsedRole))
            {
                return BadRequest(new { message = "Invalid role value" });
            }

            var updated = await _authService.UpdateStaffRoleAsync(id, parsedRole);
            return updated == null ? NotFound() : Ok(updated);
        }

        /// <summary>
        /// Soft deletes staff by setting IsActive false.
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeactivateStaff(int id)
        {
            var ok = await _authService.DeactivateStaffAsync(id);
            return ok ? NoContent() : NotFound();
        }
    }
}
