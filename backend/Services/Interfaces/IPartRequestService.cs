using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.PartRequests;
using VehicleParts.Models;

namespace VehicleParts.Services.Interfaces
{
    public interface IPartRequestService
    {
        Task<List<PartRequestDto>> GetAllAsync();
        Task<List<PartRequestDto>> GetByCustomerIdAsync(int customerId);
        Task<PartRequestDto> CreateAsync(CreatePartRequestDto dto, int customerId);
        Task<PartRequestDto> UpdateStatusAsync(int id, UpdatePartRequestStatusDto dto);
    }
}
