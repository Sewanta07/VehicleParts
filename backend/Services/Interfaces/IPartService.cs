using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Parts;

namespace VehicleParts.Services
{
    public interface IPartService {
      Task<List<PartDto>> GetAllPartsAsync();
      Task<PartDto?> GetPartByIdAsync(int id);
      Task<List<PartDto>> GetLowStockPartsAsync();
      Task<PartDto> CreatePartAsync(CreatePartDto dto);
      Task<PartDto?> UpdatePartAsync(int id, UpdatePartDto dto);
      Task<bool> DeletePartAsync(int id);
    }
}
