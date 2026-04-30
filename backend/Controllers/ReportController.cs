using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VehicleParts.Services;

namespace VehicleParts.Controllers
{
    [ApiController]
    [Route("api/reports")]
    [Authorize(Roles = "Admin")]
    public class ReportController : ControllerBase
    {
        private readonly IReportService _reportService;

        public ReportController(IReportService reportService)
        {
            _reportService = reportService;
        }

        /// <summary>Returns the daily financial report.</summary>
        [HttpGet("daily")]
        public async Task<IActionResult> GetDailyReport([FromQuery] DateTime date)
        {
            try {
                var report = await _reportService.GetDailyReportAsync(date);
                return Ok(report);
            } catch (Exception ex) {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Returns the monthly financial report.</summary>
        [HttpGet("monthly")]
        public async Task<IActionResult> GetMonthlyReport([FromQuery] int year, [FromQuery] int month)
        {
            try {
                var report = await _reportService.GetMonthlyReportAsync(year, month);
                return Ok(report);
            } catch (Exception ex) {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Returns the yearly financial report.</summary>
        [HttpGet("yearly")]
        public async Task<IActionResult> GetYearlyReport([FromQuery] int year)
        {
            try {
                var report = await _reportService.GetYearlyReportAsync(year);
                return Ok(report);
            } catch (Exception ex) {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
