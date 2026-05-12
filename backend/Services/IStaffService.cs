using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Staff;

namespace VehicleParts.Services
{
    public interface IStaffService
    {
        Task<StaffDto> CreateStaffAsync(CreateStaffRequest request);
        Task<List<StaffDto>> GetAllStaffAsync(bool? isActive = null);
        Task<StaffDto?> GetStaffByIdAsync(int id);
        Task<StaffDto> UpdateStaffAsync(int id, UpdateStaffRequest request);
        Task<bool> DeactivateStaffAsync(int id);
    }
}
