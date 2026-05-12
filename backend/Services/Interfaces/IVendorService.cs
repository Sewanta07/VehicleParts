using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Vendors;

namespace VehicleParts.Services
{
    public interface IVendorService {
      Task<List<VendorDto>> GetAllVendorsAsync();
      Task<VendorDto?> GetVendorByIdAsync(int id);
      Task<VendorDto> CreateVendorAsync(CreateVendorDto dto);
      Task<VendorDto?> UpdateVendorAsync(int id, UpdateVendorDto dto);
      Task<bool> DeleteVendorAsync(int id);
    }
}
