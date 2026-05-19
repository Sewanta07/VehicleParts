using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Notifications;

namespace VehicleParts.Services.Interfaces
{
    public interface INotificationService
    {
        Task<List<NotificationDto>> GetNotificationsByRoleAsync(string role, int? userId = null);
        Task<int> GetUnreadCountByRoleAsync(string role, int? userId = null);
        Task<NotificationDto?> MarkAsReadAsync(int id);
        Task<int> MarkAllAsReadByRoleAsync(string role, int? userId = null);
        Task CreateNotificationAsync(string type, string message, string targetRole, int? userId = null);
        Task CreateNotificationIfNotExistsAsync(string type, string message, string targetRole, int? userId = null, int withinMinutes = 60);
    }
}
