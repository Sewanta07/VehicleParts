using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories {
public interface IVendorRepository {
  Task<List<Vendor>> GetAllAsync();
  Task<Vendor?> GetByIdAsync(int id);
  Task<Vendor> CreateAsync(Vendor vendor);
  Task<Vendor> UpdateAsync(Vendor vendor);
  Task<bool> DeleteAsync(int id);
}
}
