using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.DTOs.Auth;
using VehicleParts.Helpers;
using VehicleParts.Models;
using VehicleParts.Repositories;

namespace VehicleParts.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly JwtHelper _jwtHelper;
        private readonly VehicleParts.Data.AppDbContext _db;

        public AuthService(IUserRepository userRepository, ICustomerRepository customerRepository, JwtHelper jwtHelper, VehicleParts.Data.AppDbContext db)
        {
            _userRepository = userRepository;
            _customerRepository = customerRepository;
            _jwtHelper = jwtHelper;
            _db = db;
        }

        public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedFullName = dto.FullName.Trim();

            if (await _userRepository.GetByEmailAsync(normalizedEmail) != null)
                throw new Exception("Email already exists");

            var role = dto.Role == default ? UserRole.Customer : dto.Role;
            var user = new User
            {
                FullName = normalizedFullName,
                Email = normalizedEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = role,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            await _userRepository.CreateAsync(user);

            int? customerId = null;
            if (role == UserRole.Customer)
            {
                var customer = new Customer
                {
                    FullName = normalizedFullName,
                    Email = normalizedEmail,
                    Phone = dto.Phone,
                    Address = dto.Address,
                    CreditBalance = 0,
                    CreatedAt = DateTime.UtcNow
                };
                await _customerRepository.AddAsync(customer);
                await _db.SaveChangesAsync(); // Save to generate customer.Id
                customerId = customer.Id;

                if (dto.Vehicle != null && !string.IsNullOrWhiteSpace(dto.Vehicle.VehicleNumber))
                {
                    var vehicle = new Vehicle
                    {
                        CustomerId = customer.Id,
                        Make = dto.Vehicle.Make ?? string.Empty,
                        Model = dto.Vehicle.Model ?? string.Empty,
                        Year = dto.Vehicle.Year,
                        VehicleNumber = dto.Vehicle.VehicleNumber,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _db.Vehicles.AddAsync(vehicle);
                    await _db.SaveChangesAsync();
                }
            }

            var token = _jwtHelper.GenerateToken(user, customerId);
            return new AuthResponseDto
            {
                Token = token,
                Role = user.Role.ToString(),
                FullName = user.FullName,
                Email = user.Email
            };
        }

        public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var user = await _userRepository.GetByEmailAsync(normalizedEmail);
            if (user == null || !user.IsActive || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                throw new Exception("Invalid credentials");
            
            int? customerId = null;
            if (user.Role == UserRole.Customer)
            {
                var allCustomers = await _customerRepository.GetAllAsync();
                var customer = allCustomers.FirstOrDefault(c => c.Email.ToLower() == user.Email.ToLower());
                customerId = customer?.Id;
            }

            var token = _jwtHelper.GenerateToken(user, customerId);
            return new AuthResponseDto
            {
                Token = token,
                Role = user.Role.ToString(),
                FullName = user.FullName,
                Email = user.Email
            };
        }

        public async Task<IEnumerable<User>> GetAllStaffAsync()
        {
            var users = await _userRepository.GetAllAsync();
            return users.Where(u => u.Role == UserRole.Staff).OrderByDescending(u => u.CreatedAt);
        }

        public async Task<User?> CreateStaffAsync(RegisterDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedFullName = dto.FullName.Trim();

            if (await _userRepository.GetByEmailAsync(normalizedEmail) != null)
                throw new Exception("Email already exists");

            var staff = new User
            {
                FullName = normalizedFullName,
                Email = normalizedEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role == default ? UserRole.Staff : dto.Role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            
            await _userRepository.CreateAsync(staff);
            return staff;
        }

        public async Task<User?> UpdateStaffRoleAsync(int id, UserRole role)
        {
            var staff = await _userRepository.GetByIdAsync(id);
            if (staff == null || staff.Role != UserRole.Staff) return null;

            staff.Role = role;
            await _userRepository.UpdateAsync(staff);
            return staff;
        }

        public async Task<bool> DeactivateStaffAsync(int id)
        {
            var staff = await _userRepository.GetByIdAsync(id);
            if (staff == null || staff.Role != UserRole.Staff) return false;

            staff.IsActive = false;
            await _userRepository.UpdateAsync(staff);
            return true;
        }

        public async Task<bool> ActivateStaffAsync(int id)
        {
            var staff = await _userRepository.GetByIdAsync(id);
            if (staff == null || staff.Role != UserRole.Staff) return false;

            staff.IsActive = true;
            await _userRepository.UpdateAsync(staff);
            return true;
        }

        public async Task<UserProfileDto?> GetMyProfileAsync(int userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null) return null;

            return new UserProfileDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            };
        }

        public async Task<UserProfileDto?> UpdateMyProfileAsync(int userId, UpdateProfileDto dto)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null) return null;

            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedFullName = dto.FullName.Trim();

            if (string.IsNullOrWhiteSpace(normalizedEmail) || string.IsNullOrWhiteSpace(normalizedFullName))
            {
                throw new Exception("Full name and email are required.");
            }

            var existing = await _userRepository.GetByEmailAsync(normalizedEmail);
            if (existing != null && existing.Id != userId)
            {
                throw new Exception("Email already exists");
            }

            user.FullName = normalizedFullName;
            user.Email = normalizedEmail;
            await _userRepository.UpdateAsync(user);

            return new UserProfileDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.ToString(),
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            };
        }
    }
}