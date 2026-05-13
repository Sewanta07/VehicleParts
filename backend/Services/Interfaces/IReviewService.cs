using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Reviews;

namespace VehicleParts.Services.Interfaces
{
    public interface IReviewService
    {
        Task<List<ReviewDto>> GetAllAsync();
        Task<ReviewDto> CreateAsync(CreateReviewDto dto, int customerId);
        Task<ReviewDto?> ToggleVisibilityAsync(int id);
        Task<bool> DeleteAsync(int id);
    }
}
