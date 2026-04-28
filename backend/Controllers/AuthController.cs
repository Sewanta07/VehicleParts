using Microsoft.AspNetCore.Mvc;
using VehicleParts.DTOs.Auth;
using VehicleParts.Models;
using VehicleParts.Services;

namespace VehicleParts.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        /// <summary>Registers a new customer account and returns JWT details.</summary>
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            try
            {
                dto.Role = UserRole.Customer;
                var result = await _authService.RegisterAsync(dto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Authenticates user credentials and returns JWT token payload.</summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            try
            {
                var result = await _authService.LoginAsync(dto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        /// <summary>Returns all staff users for admin management.</summary>
        [HttpGet("staff")]
        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetStaff()
        {
            try
            {
                var staff = await _authService.GetAllStaffAsync();
                return Ok(staff);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Creates a new staff user as admin.</summary>
        [HttpPost("staff")]
        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateStaff([FromBody] RegisterDto dto)
        {
            try
            {
                dto.Role = UserRole.Staff;
                var staff = await _authService.CreateStaffAsync(dto);
                return Created($"/api/auth/staff/{staff?.Id}", staff);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Updates staff role for the given staff user id.</summary>
        [HttpPut("staff/{id}")]
        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStaffRole(int id, [FromBody] string role)
        {
            try
            {
                if (!Enum.TryParse<UserRole>(role, out var parsedRole))
                {
                    return BadRequest(new { message = "Invalid role value" });
                }

                var staff = await _authService.UpdateStaffRoleAsync(id, parsedRole);
                return staff == null ? NotFound() : Ok(staff);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Deactivates a staff user without deleting the record.</summary>
        [HttpDelete("staff/{id}")]
        [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeactivateStaff(int id)
        {
            try
            {
                var deactivated = await _authService.DeactivateStaffAsync(id);
                return deactivated ? NoContent() : NotFound();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }
    }
}