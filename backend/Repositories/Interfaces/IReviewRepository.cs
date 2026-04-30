using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories.Interfaces
{
    public interface IReviewRepository
    {
        Task<List<Review>> GetAllAsync();
        Task AddAsync(Review review);
        Task SaveChangesAsync();
    }
}
