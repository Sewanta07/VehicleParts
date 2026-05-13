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
        private readonly Services.Interfaces.IFinancialReportService _financialReportService;
        private readonly Validators.Reports.FinancialReportQueryValidator _validator;
        private readonly ILogger<ReportController> _logger;

        public ReportController(
            Services.Interfaces.IFinancialReportService financialReportService,
            Validators.Reports.FinancialReportQueryValidator validator,
            ILogger<ReportController> logger)
        {
            _financialReportService = financialReportService;
            _validator = validator;
            _logger = logger;
        }

        /// <summary>Returns the daily financial report.</summary>
        [HttpGet("daily")]
        public async Task<IActionResult> GetDailyReport([FromQuery] DateTime date)
        {
            try {
                var report = await _financialReportService.GenerateReportAsync("daily", date, null, null);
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
                var report = await _financialReportService.GenerateReportAsync("monthly", null, month, year);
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
                var report = await _financialReportService.GenerateReportAsync("yearly", null, null, year);
                return Ok(report);
            } catch (Exception ex) {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>Returns a summary for the admin dashboard.</summary>
        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            try
            {
                var report = await _financialReportService.GenerateSummaryAsync();
                return Ok(report);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to generate summary");
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>
        /// Generates a financial report for the given period. Only accessible by Admin role.
        /// </summary>
        [HttpGet("financial")]
        public async Task<IActionResult> GetFinancialReport(
            [FromQuery] string type,
            [FromQuery] DateTime? date,
            [FromQuery] int? month,
            [FromQuery] int? year)
        {
            var query = new Validators.Reports.FinancialReportQuery
            {
                Type = type,
                Date = date,
                Month = month,
                Year = year
            };

            var validationResult = _validator.Validate(query);
            if (!validationResult.IsValid)
            {
                return BadRequest(Models.ApiResponse<DTOs.Reports.FinancialReportDto>.Fail(validationResult.ToDictionary()));
            }

            try
            {
                var report = await _financialReportService.GenerateReportAsync(type, date, month, year);
                return Ok(Models.ApiResponse<DTOs.Reports.FinancialReportDto>.Ok(report));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to generate financial report");
                return StatusCode(500, Models.ApiResponse<DTOs.Reports.FinancialReportDto>.Fail("An error occurred while generating the report."));
            }
        }
    }
}
