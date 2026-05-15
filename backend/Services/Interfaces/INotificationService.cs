using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Notifications;

namespace VehicleParts.Services.Interfaces
{
    public interface INotificationService
    {
        Task<List<NotificationDto>> GetNotificationsByRoleAsync(string role);
        Task<int> GetUnreadCountByRoleAsync(string role);
        Task<NotificationDto?> MarkAsReadAsync(int id);
        Task<int> MarkAllAsReadByRoleAsync(string role);
        Task CreateNotificationAsync(string type, string message, string targetRole);
    }
}
