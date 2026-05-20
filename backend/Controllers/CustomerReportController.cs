using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Controllers
{
    [ApiController]
    [Route("api/customer-reports")]
    [Authorize(Roles = "Admin,Staff")]
    public class CustomerReportController : ControllerBase
    {
        private readonly ICustomerReportService _customerReportService;

        public CustomerReportController(ICustomerReportService customerReportService)
        {
            _customerReportService = customerReportService;
        }

        /// <summary>Returns regular customers with more than 2 invoices.</summary>
        [HttpGet("regulars")]
        public async Task<IActionResult> GetRegularCustomers()
        {
            try
            {
                var result = await _customerReportService.GetRegularCustomersAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred", detail = ex.Message });
            }
        }

        /// <summary>Returns top 20 high spending customers.</summary>
        [HttpGet("high-spenders")]
        public async Task<IActionResult> GetHighSpenders()
        {
            try
            {
                var result = await _customerReportService.GetHighSpendersAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred", detail = ex.Message });
            }
        }

        /// <summary>Returns customers with unpaid credit invoices older than 1 month.</summary>
        [HttpGet("pending-credits")]
        public async Task<IActionResult> GetPendingCredits()
        {
            try
            {
                var result = await _customerReportService.GetPendingCreditsAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred", detail = ex.Message });
            }
        }
    }
}

