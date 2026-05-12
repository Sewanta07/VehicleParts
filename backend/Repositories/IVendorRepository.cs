using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    public interface IVendorRepository
    {
        Task<Vendor?> GetByIdAsync(int id);
        Task<List<Vendor>> GetAllAsync(string? search = null);
        Task AddAsync(Vendor vendor);
        Task UpdateAsync(Vendor vendor);
        Task DeleteAsync(Vendor vendor);
        Task<int> GetPartsCountAsync(int vendorId);
        Task SaveChangesAsync();
    }
}
