using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.DTOs.PartRequests;
using VehicleParts.Models;
using VehicleParts.Repositories.Interfaces;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class PartRequestService : IPartRequestService
    {
        private readonly IPartRequestRepository _partRequestRepository;
        private readonly INotificationService _notificationService;

        public PartRequestService(IPartRequestRepository partRequestRepository, INotificationService notificationService)
        {
            _partRequestRepository = partRequestRepository;
            _notificationService = notificationService;
        }

        public async Task<List<PartRequestDto>> GetAllAsync()
        {
            var requests = await _partRequestRepository.GetAllAsync();
            return requests.Select(MapToDto).ToList();
        }

        public async Task<List<PartRequestDto>> GetByCustomerIdAsync(int customerId)
        {
            var requests = await _partRequestRepository.GetByCustomerIdAsync(customerId);
            return requests.Select(MapToDto).ToList();
        }

        public async Task<PartRequestDto> CreateAsync(CreatePartRequestDto dto, int customerId)
        {
            if (string.IsNullOrWhiteSpace(dto.PartName))
                throw new Exception("Part name is required");

            var request = new PartRequest
            {
                CustomerId = customerId,
                PartName = dto.PartName.Trim(),
                Description = dto.Description?.Trim() ?? string.Empty,
                RequestedAt = DateTime.UtcNow,
                Status = "Pending",
                AdminNotes = string.Empty
            };

            await _partRequestRepository.AddAsync(request);
            await _partRequestRepository.SaveChangesAsync();

            await _notificationService.CreateNotificationAsync("PartRequest", $"New part request: {dto.PartName}.", "Admin");
            await _notificationService.CreateNotificationAsync("PartRequest", $"New part request: {dto.PartName}.", "Staff");

            return MapToDto(request);
        }

        public async Task<PartRequestDto> UpdateStatusAsync(int id, UpdatePartRequestStatusDto dto)
        {
            var validStatuses = new[] { "Pending", "Ordered", "Available", "Rejected" };
            if (!Array.Exists(validStatuses, s => s.Equals(dto.Status, StringComparison.OrdinalIgnoreCase)))
                throw new Exception($"Invalid status. Valid values: {string.Join(", ", validStatuses)}");

            var request = await _partRequestRepository.GetByIdAsync(id);
            if (request == null) throw new Exception("Part request not found");

            request.Status = dto.Status;
            request.AdminNotes = dto.AdminNotes?.Trim() ?? request.AdminNotes;
            await _partRequestRepository.SaveChangesAsync();

            await _notificationService.CreateNotificationAsync("PartRequest", $"Your part request for '{request.PartName}' was updated to {request.Status}.", "Customer", request.CustomerId);

            return MapToDto(request);
        }

        private static PartRequestDto MapToDto(PartRequest pr) => new()
        {
            Id = pr.Id,
            CustomerId = pr.CustomerId,
            CustomerName = pr.Customer?.FullName ?? "Unknown",
            PartName = pr.PartName,
            Description = pr.Description,
            RequestedAt = pr.RequestedAt,
            Status = pr.Status,
            AdminNotes = pr.AdminNotes
        };
    }
}
