using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.Extensions.Logging;
using VehicleParts.DTOs.Staff;
using VehicleParts.Models;
using VehicleParts.Repositories;
using BCrypt.Net;

namespace VehicleParts.Services
{
    public class StaffService : IStaffService
    {
        private readonly IStaffRepository _staffRepo;
        private readonly IMapper _mapper;
        private readonly ILogger<StaffService> _logger;

        public StaffService(IStaffRepository staffRepo, IMapper mapper, ILogger<StaffService> logger)
        {
            _staffRepo = staffRepo;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<StaffDto> CreateStaffAsync(CreateStaffRequest request)
        {
            // Check email uniqueness
            var existing = await _staffRepo.GetByEmailAsync(request.Email);
            if (existing != null)
                throw new InvalidOperationException("Email already exists.");

            var staffCount = await _staffRepo.CountAsync();
            var employeeCode = $"EMP-{(staffCount + 1).ToString("D3")}";
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

            var user = new User
            {
                FullName = request.FullName,
                Email = request.Email,
                PasswordHash = passwordHash,
                Role = "Staff",
                Phone = request.Phone,
                IsActive = true
            };
            var staff = new Staff
            {
                User = user,
                EmployeeCode = employeeCode,
                Department = request.Department,
                HiredAt = DateTime.UtcNow
            };
            await _staffRepo.AddAsync(staff);
            await _staffRepo.SaveChangesAsync();
            _logger.LogInformation("Staff created: {Email}", request.Email);
            return _mapper.Map<StaffDto>(staff);
        }

        public async Task<List<StaffDto>> GetAllStaffAsync(bool? isActive = null)
        {
            var staffList = await _staffRepo.GetAllAsync(isActive);
            return staffList.Select(_mapper.Map<StaffDto>).ToList();
        }

        public async Task<StaffDto?> GetStaffByIdAsync(int id)
        {
            var staff = await _staffRepo.GetByIdAsync(id);
            return staff == null ? null : _mapper.Map<StaffDto>(staff);
        }

        public async Task<StaffDto> UpdateStaffAsync(int id, UpdateStaffRequest request)
        {
            var staff = await _staffRepo.GetByIdAsync(id);
            if (staff == null)
                throw new KeyNotFoundException("Staff not found.");
            staff.User.FullName = request.FullName;
            staff.User.Phone = request.Phone;
            staff.Department = request.Department;
            await _staffRepo.UpdateAsync(staff);
            await _staffRepo.SaveChangesAsync();
            _logger.LogInformation("Staff updated: {Id}", id);
            return _mapper.Map<StaffDto>(staff);
        }

        public async Task<bool> DeactivateStaffAsync(int id)
        {
            var staff = await _staffRepo.GetByIdAsync(id);
            if (staff == null)
                throw new KeyNotFoundException("Staff not found.");
            staff.User.IsActive = false;
            await _staffRepo.UpdateAsync(staff);
            await _staffRepo.SaveChangesAsync();
            _logger.LogInformation("Staff deactivated: {Id}", id);
            return true;
        }
    }
}
