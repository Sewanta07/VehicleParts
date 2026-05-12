using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    public interface IStaffRepository
    {
        Task<Staff?> GetByIdAsync(int id);
        Task<Staff?> GetByEmailAsync(string email);
        Task<List<Staff>> GetAllAsync(bool? isActive = null);
        Task AddAsync(Staff staff);
        Task UpdateAsync(Staff staff);
        Task<int> CountAsync();
        Task SaveChangesAsync();
    }
}
