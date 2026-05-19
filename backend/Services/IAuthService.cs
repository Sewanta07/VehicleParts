using VehicleParts.DTOs.Auth;
using VehicleParts.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace VehicleParts.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
        Task SendPasswordResetAsync(string email);
        Task SendVerificationEmailAsync(string email);
        Task ResetPasswordAsync(string token, string newPassword);
        Task VerifyEmailAsync(string token);
        Task<IEnumerable<User>> GetAllStaffAsync();
        Task<User?> CreateStaffAsync(RegisterDto dto);
        Task<User?> UpdateStaffRoleAsync(int id, UserRole role);
        Task<bool> DeactivateStaffAsync(int id);
        Task<bool> ActivateStaffAsync(int id);
        Task<UserProfileDto?> GetMyProfileAsync(int userId);
        Task<UserProfileDto?> UpdateMyProfileAsync(int userId, UpdateProfileDto dto);
    }
}