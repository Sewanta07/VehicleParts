using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using VehicleParts.Services;
using VehicleParts.DTOs.Customer;

namespace VehicleParts.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Route("api/customers")]
    [Authorize]
    public class CustomerController : ControllerBase
    {
        private readonly CustomerService _customerService;
        public CustomerController(CustomerService customerService)
        {
            _customerService = customerService;
        }

        /// <summary>Returns all customers for staff and admin for users.</summary>
        [HttpGet]
        [Authorize(Roles = "Admin,Staff")]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                return Ok(await _customerService.GetAllCustomers());
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Returns a customer with associated vehicle information.</summary>
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Staff")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var customer = await _customerService.GetCustomerById(id);
                return customer == null ? NotFound() : Ok(customer);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Creates customer and vehicle in one request for staff users.</summary>
        [HttpPost]
        [Authorize(Roles = "Staff,Admin")]
        public async Task<IActionResult> Create([FromBody] CreateCustomerDto dto)
        {
            try
            {
                var staffIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(ClaimTypes.Name) ?? "0";
                var staffId = int.TryParse(staffIdClaim, out var parsedId) ? parsedId : 0;
                var customer = await _customerService.CreateCustomerWithVehicle(dto, staffId);
                return Created($"/api/customers/{customer.Id}", customer);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Updates the basic customer profile fields.</summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Staff")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateCustomerDto dto)
        {
            try
            {
                var customer = await _customerService.UpdateCustomer(id, dto);
                return customer == null ? NotFound() : Ok(customer);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Searches customers by name, phone, email, id, or vehicle number.</summary>
        [HttpGet("search")]
        [Authorize(Roles = "Admin,Staff")]
        public async Task<IActionResult> Search(
            [FromQuery] string? query,
            [FromQuery] string? vehicleNumber,
            [FromQuery] string? phone,
            [FromQuery] int? customerId)
        {
            try
            {
                var results = await _customerService.SearchCustomers(query, vehicleNumber, phone, customerId);
                return Ok(results);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Returns customer details, invoices, vehicles, and credit balance.</summary>
        [HttpGet("{id}/history")]
        [Authorize(Roles = "Admin,Staff")]
        public async Task<IActionResult> History(int id)
        {
            try
            {
                var history = await _customerService.GetCustomerHistory(id);
                return history == null ? NotFound() : Ok(history);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>
        /// Returns past sales invoices for a customer.
        /// </summary>
        [HttpGet("{id}/purchase-history")]
        [Authorize(Roles = "Admin,Staff")]
        public async Task<IActionResult> PurchaseHistory(int id)
        {
            try
            {
                return Ok(await _customerService.GetPurchaseHistory(id));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Returns logged-in customer's purchase and appointment history.</summary>
        [HttpGet("my-history")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> MyHistory()
        {
            try
            {
                var email = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
                return Ok(await _customerService.GetMyHistory(email));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Returns logged-in customer's profile.</summary>
        [HttpGet("me")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> MyProfile()
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                var profile = await _customerService.GetCustomerById(customerId);
                NormalizeProfileImageUrl(profile);
                return profile == null ? NotFound() : Ok(profile);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>Updates logged-in customer's profile fields.</summary>
        [HttpPut("me")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateCustomerDto dto)
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                var updated = await _customerService.UpdateCustomer(customerId, dto);
                return updated == null ? NotFound() : Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Updates logged-in customer's profile image.</summary>
        [HttpPut("me/profile-image")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> UpdateMyProfileImage([FromForm] UpdateCustomerImageDto dto)
        {
            try
            {
                if (dto.ProfileImage == null || dto.ProfileImage.Length == 0)
                {
                    return BadRequest(new { message = "ProfileImage file is required." });
                }

                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                var updated = await _customerService.UpdateCustomerProfileImage(customerId, dto.ProfileImage);
                NormalizeProfileImageUrl(updated);
                return updated == null ? NotFound() : Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Adds a vehicle for a specific customer (staff/admin use).
        /// </summary>
        [HttpPost("{customerId}/vehicles")]
        [Authorize(Roles = "Staff,Admin")]
        public async Task<IActionResult> AddVehicleForCustomer(int customerId, [FromBody] CreateVehicleDto dto)
        {
            try
            {
                var vehicle = await _customerService.AddVehicle(customerId, dto);
                return Created($"/api/customers/{customerId}/vehicles/{vehicle.Id}", vehicle);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Lists vehicles for a specific customer.
        /// </summary>
        [HttpGet("{customerId}/vehicles")]
        [Authorize(Roles = "Staff,Admin")]
        public async Task<IActionResult> GetVehiclesForCustomer(int customerId)
        {
            try
            {
                return Ok(await _customerService.GetVehicles(customerId));
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Adds a vehicle for logged in customer.
        /// </summary>
        [HttpPost("me/vehicles")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> AddMyVehicle([FromBody] CreateVehicleDto dto)
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                var vehicle = await _customerService.AddVehicle(customerId, dto);
                return Created($"/api/customers/me/vehicles/{vehicle.Id}", vehicle);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Removes a logged in customer's vehicle.
        /// </summary>
        [HttpDelete("me/vehicles/{vehicleId}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> RemoveMyVehicle(int vehicleId)
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                var removed = await _customerService.RemoveVehicle(customerId, vehicleId);
                return removed ? NoContent() : NotFound();
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Updates a logged in customer's vehicle.
        /// </summary>
        [HttpPut("me/vehicles/{vehicleId}")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> UpdateMyVehicle(int vehicleId, [FromBody] CreateVehicleDto dto)
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                var updated = await _customerService.UpdateVehicle(customerId, vehicleId, dto);
                return updated == null ? NotFound() : Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Returns logged in customer purchase history with item details.
        /// </summary>
        [HttpGet("me/purchase-history")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> MyPurchaseHistory()
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                return Ok(await _customerService.GetPurchaseHistory(customerId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>
        /// Returns logged in customer appointment history.
        /// </summary>
        [HttpGet("me/appointments")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> MyAppointmentsHistory()
        {
            try
            {
                var claimValue = User.FindFirstValue("customerId");
                if (!int.TryParse(claimValue, out var customerId))
                {
                    return Unauthorized(new { message = "Invalid customer claim." });
                }

                return Ok(await _customerService.GetAppointmentHistory(customerId));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        private void NormalizeProfileImageUrl(CustomerWithVehicleDto? profile)
        {
            if (profile == null || string.IsNullOrWhiteSpace(profile.ImageUrl) || profile.ImageUrl.StartsWith("http", StringComparison.OrdinalIgnoreCase))
            {
                return;
            }

            profile.ImageUrl = $"{Request.Scheme}://{Request.Host}{profile.ImageUrl}";
        }
    }
}
