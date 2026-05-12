using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using VehicleParts.DTOs.AI;
using VehicleParts.Models;
using VehicleParts.Services.AI;

namespace VehicleParts.Controllers
{
    [ApiController]
    [Route("api/ai")]
    [Authorize(Roles = "Customer")]
    public class AiPredictionController : ControllerBase
    {
        private readonly IVehiclePredictionService _predictionService;
        private readonly ILogger<AiPredictionController> _logger;

        public AiPredictionController(IVehiclePredictionService predictionService, ILogger<AiPredictionController> logger)
        {
            _predictionService = predictionService;
            _logger = logger;
        }

        /// <summary>
        /// Returns AI-generated vehicle condition predictions for all vehicles belonging to the logged-in customer.
        /// </summary>
        [HttpGet("predictions")]
        public async Task<IActionResult> GetPredictions()
        {
            try
            {
                var customerId = int.Parse(User.FindFirst("customerId")!.Value);
                var predictions = await _predictionService.GetPredictionsAsync(customerId);
                return Ok(ApiResponse<List<VehiclePredictionDto>>.Success(predictions, "Predictions generated successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in GetPredictions endpoint");
                return StatusCode(500, ApiResponse<object>.Fail("Failed to generate predictions"));
            }
        }
    }
}
