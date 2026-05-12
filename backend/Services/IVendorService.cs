using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Vendors;

namespace VehicleParts.Services
{
    public interface IVendorService
    {
        Task<VendorDto> CreateVendorAsync(CreateVendorRequest request);
        Task<List<VendorDto>> GetAllVendorsAsync(string? search = null);
        Task<VendorDto?> GetVendorByIdAsync(int id);
        Task<VendorDto> UpdateVendorAsync(int id, CreateVendorRequest request);
        Task<bool> DeleteVendorAsync(int id);
    }
}
