using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Parts;

namespace VehicleParts.Services
{
    public interface IPartService
    {
        Task<PartDto> CreatePartAsync(CreatePartRequest request);
        Task<List<PartDto>> GetAllPartsAsync(string? category = null, int? vendorId = null, bool? lowStock = null, string? search = null);
        Task<PartDto?> GetPartByIdAsync(int id);
        Task<PartDto> UpdatePartAsync(int id, CreatePartRequest request);
        Task<bool> DeletePartAsync(int id);
    }
}
