using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.AI;

namespace VehicleParts.Services.AI
{
    /// <summary>
    /// Analyzes vehicle condition and purchase history to generate rule-based part failure predictions.
    /// Returns predictions for all customer vehicles.
    /// </summary>
    public interface IVehiclePredictionService
    {
        /// <summary>
        /// Generates predictions for all vehicles of a customer.
        /// </summary>
        /// <param name="customerId">The ID of the customer extracted from JWT claims.</param>
        Task<List<VehiclePredictionDto>> GetPredictionsAsync(int customerId);
    }
}
