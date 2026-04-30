using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories.Interfaces
{
    public interface IPartRequestRepository
    {
        Task<List<PartRequest>> GetAllAsync();
        Task<List<PartRequest>> GetByCustomerIdAsync(int customerId);
        Task<PartRequest?> GetByIdAsync(int id);
        Task AddAsync(PartRequest request);
        Task SaveChangesAsync();
    }
}
