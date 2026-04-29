using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.Auth;
using VehicleParts.Helpers;
using VehicleParts.Models;

namespace VehicleParts.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _db;
        private readonly JwtHelper _jwtHelper;
        public AuthService(AppDbContext db, JwtHelper jwtHelper)
        {
            _db = db;
            _jwtHelper = jwtHelper;
        }

        public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedFullName = dto.FullName.Trim();

            if (await _db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail))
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

            await _db.Users.AddAsync(user);
            await _db.SaveChangesAsync();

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
                await _db.Customers.AddAsync(customer);
                await _db.SaveChangesAsync();
                customerId = customer.Id;
            }

            var token = _jwtHelper.GenerateToken(user, customerId);
            return new AuthResponseDto
            {
                Token = token,
                UserId = user.Id,
                CustomerId = customerId,
                Role = user.Role,
                FullName = user.FullName,
                ExpiresAt = DateTime.UtcNow.AddHours(24)
            };
        }

        public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == normalizedEmail && u.IsActive);
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                throw new Exception("Invalid credentials");
            var customerId = user.Role == UserRole.Customer
                ? await _db.Customers.Where(c => c.Email.ToLower() == user.Email.ToLower()).Select(c => (int?)c.Id).FirstOrDefaultAsync()
                : null;
            var token = _jwtHelper.GenerateToken(user, customerId);
            return new AuthResponseDto
            {
                Token = token,
                UserId = user.Id,
                CustomerId = customerId,
                Role = user.Role,
                FullName = user.FullName,
                ExpiresAt = DateTime.UtcNow.AddHours(24)
            };
        }

        public async Task<IEnumerable<User>> GetAllStaffAsync()
        {
            return await _db.Users
                .Where(u => u.Role == UserRole.Staff)
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();
        }

        public async Task<User?> CreateStaffAsync(RegisterDto dto)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedFullName = dto.FullName.Trim();

            if (await _db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail))
            {
                throw new Exception("Email already exists");
            }

            var staff = new User
            {
                FullName = normalizedFullName,
                Email = normalizedEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role == default ? UserRole.Staff : dto.Role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            await _db.Users.AddAsync(staff);
            await _db.SaveChangesAsync();
            return staff;
        }

        public async Task<User?> UpdateStaffRoleAsync(int id, UserRole role)
        {
            var staff = await _db.Users.FirstOrDefaultAsync(u => u.Id == id && u.Role == UserRole.Staff);
            if (staff == null)
            {
                return null;
            }

            staff.Role = role;
            await _db.SaveChangesAsync();
            return staff;
        }

        public async Task<bool> DeactivateStaffAsync(int id)
        {
            var staff = await _db.Users.FirstOrDefaultAsync(u => u.Id == id && u.Role == UserRole.Staff);
            if (staff == null)
            {
                return false;
            }

            staff.IsActive = false;
            await _db.SaveChangesAsync();
            return true;
        }
    }
}