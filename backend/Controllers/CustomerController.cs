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

        /// <summary>Returns all customers for staff and admin users.</summary>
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
        [Authorize(Roles = "Staff")]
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
        public async Task<IActionResult> Search([FromQuery] string q)
        {
            try
            {
                var results = await _customerService.SearchCustomers(q);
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
                var email = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
                var customers = await _customerService.SearchCustomers(email);
                var profile = customers.FirstOrDefault(c => string.Equals(c.Email, email, StringComparison.OrdinalIgnoreCase));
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
                var email = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
                var customers = await _customerService.SearchCustomers(email);
                var profile = customers.FirstOrDefault(c => string.Equals(c.Email, email, StringComparison.OrdinalIgnoreCase));
                if (profile == null) return NotFound();

                var updated = await _customerService.UpdateCustomer(profile.Id, dto);
                return updated == null ? NotFound() : Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}