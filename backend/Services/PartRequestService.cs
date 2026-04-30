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

        public PartRequestService(IPartRequestRepository partRequestRepository)
        {
            _partRequestRepository = partRequestRepository;
        }

        public async Task<List<PartRequestDto>> GetAllAsync()
        {
            var requests = await _partRequestRepository.GetAllAsync();
            return requests.Select(pr => new PartRequestDto
            {
                Id = pr.Id,
                CustomerId = pr.CustomerId,
                CustomerName = pr.Customer?.FullName ?? "Unknown",
                PartName = pr.PartName,
                Description = pr.Description,
                RequestedAt = pr.RequestedAt,
                Status = pr.Status
            }).ToList();
        }

        public async Task<List<PartRequestDto>> GetByCustomerIdAsync(int customerId)
        {
            var requests = await _partRequestRepository.GetByCustomerIdAsync(customerId);
            return requests.Select(pr => new PartRequestDto
            {
                Id = pr.Id,
                CustomerId = pr.CustomerId,
                CustomerName = "",
                PartName = pr.PartName,
                Description = pr.Description,
                RequestedAt = pr.RequestedAt,
                Status = pr.Status
            }).ToList();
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
                Status = "Pending"
            };

            await _partRequestRepository.AddAsync(request);
            await _partRequestRepository.SaveChangesAsync();

            return new PartRequestDto
            {
                Id = request.Id,
                CustomerId = request.CustomerId,
                CustomerName = "",
                PartName = request.PartName,
                Description = request.Description,
                RequestedAt = request.RequestedAt,
                Status = request.Status
            };
        }
    }
}
