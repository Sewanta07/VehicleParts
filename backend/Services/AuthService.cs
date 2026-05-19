using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using VehicleParts.DTOs.Auth;
using VehicleParts.Helpers;
using VehicleParts.Models;
using VehicleParts.Repositories;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly JwtHelper _jwtHelper;
        private readonly IEmailService _emailService;
        private readonly VehicleParts.Data.AppDbContext _db;
        private readonly IWebHostEnvironment _environment;

        public AuthService(IUserRepository userRepository, ICustomerRepository customerRepository, JwtHelper jwtHelper, IEmailService emailService, VehicleParts.Data.AppDbContext db, IWebHostEnvironment environment)
        {
            _userRepository = userRepository;
            _customerRepository = customerRepository;
            _jwtHelper = jwtHelper;
            _emailService = emailService;
            _db = db;
            _environment = environment;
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
                ImageUrl = string.Empty,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = role,
                EmailVerified = role != UserRole.Customer,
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

            if (role == UserRole.Customer)
            {
                await SendVerificationEmailInternalAsync(user);
            }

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

            if (user.Role == UserRole.Customer && !user.EmailVerified)
            {
                await SendVerificationEmailInternalAsync(user);
                throw new Exception("Email not verified. We sent a new verification link to your inbox.");
            }
            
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

        public async Task SendPasswordResetAsync(string email)
        {
            var normalizedEmail = email.Trim().ToLowerInvariant();
            var user = await _userRepository.GetByEmailAsync(normalizedEmail);
            if (user == null || !user.IsActive)
            {
                return;
            }

            var resetToken = _jwtHelper.GenerateActionToken("password-reset", user.Id, user.Email, TimeSpan.FromHours(2));
            var resetUrl = $"https://localhost:5007/reset-password?token={Uri.EscapeDataString(resetToken)}";
            await _emailService.SendPasswordResetEmailAsync(user.Email, user.FullName, resetUrl);
        }

        public async Task SendVerificationEmailAsync(string email)
        {
            var normalizedEmail = email.Trim().ToLowerInvariant();
            var user = await _userRepository.GetByEmailAsync(normalizedEmail);
            if (user == null || !user.IsActive)
            {
                return;
            }

            await SendVerificationEmailInternalAsync(user);
        }

        public async Task ResetPasswordAsync(string token, string newPassword)
        {
            var principal = _jwtHelper.ValidateToken(token) ?? throw new Exception("Invalid or expired reset token");
            var purpose = principal.FindFirstValue("purpose") ?? principal.FindFirstValue("action") ?? string.Empty;
            if (!purpose.Equals("password-reset", StringComparison.OrdinalIgnoreCase))
                throw new Exception("Invalid reset token");

            var userIdClaim = principal.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0";
            if (!int.TryParse(userIdClaim, out var userId) || userId <= 0)
                throw new Exception("Invalid reset token");

            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null || !user.IsActive)
                throw new Exception("Account not found");

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
            await _userRepository.UpdateAsync(user);
        }

        public async Task VerifyEmailAsync(string token)
        {
            var principal = _jwtHelper.ValidateToken(token) ?? throw new Exception("Invalid or expired verification token");
            var purpose = principal.FindFirstValue("purpose") ?? principal.FindFirstValue("action") ?? string.Empty;
            if (!purpose.Equals("email-verify", StringComparison.OrdinalIgnoreCase))
                throw new Exception("Invalid verification token");

            var userIdClaim = principal.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0";
            if (!int.TryParse(userIdClaim, out var userId) || userId <= 0)
                throw new Exception("Invalid verification token");

            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
                throw new Exception("Account not found");

            user.EmailVerified = true;
            await _userRepository.UpdateAsync(user);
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
                ImageUrl = string.Empty,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = dto.Role == default ? UserRole.Staff : dto.Role,
                EmailVerified = true,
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
                ImageUrl = user.ImageUrl,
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

            if (dto.ProfileImage != null && dto.ProfileImage.Length > 0)
            {
                user.ImageUrl = await SaveProfileImageAsync(dto.ProfileImage);
            }

            await _userRepository.UpdateAsync(user);

            return new UserProfileDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                ImageUrl = user.ImageUrl,
                Role = user.Role.ToString(),
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt
            };
        }

        private async Task SendVerificationEmailInternalAsync(User user)
        {
            var verificationToken = _jwtHelper.GenerateActionToken("email-verify", user.Id, user.Email, TimeSpan.FromDays(2));
            var verificationUrl = $"https://localhost:5007/verify-email?token={Uri.EscapeDataString(verificationToken)}";
            await _emailService.SendEmailVerificationAsync(user.Email, user.FullName, verificationUrl);
        }

        private async Task<string> SaveProfileImageAsync(Microsoft.AspNetCore.Http.IFormFile file)
        {
            var webRootPath = string.IsNullOrWhiteSpace(_environment.WebRootPath)
                ? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot")
                : _environment.WebRootPath;

            var uploadsDirectory = Path.Combine(webRootPath, "uploads", "profile-images");
            Directory.CreateDirectory(uploadsDirectory);

            var fileExtension = Path.GetExtension(file.FileName);
            if (string.IsNullOrWhiteSpace(fileExtension))
            {
                fileExtension = ".png";
            }

            var fileName = $"{Guid.NewGuid():N}{fileExtension}";
            var filePath = Path.Combine(uploadsDirectory, fileName);

            await using var stream = File.Create(filePath);
            await file.CopyToAsync(stream);

            return $"/uploads/profile-images/{fileName}";
        }
    }
}