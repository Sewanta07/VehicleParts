using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Notifications;

namespace VehicleParts.Services.Interfaces
{
    public interface INotificationService
    {
        Task<List<NotificationDto>> GetAdminNotificationsAsync();
        Task<int> GetAdminUnreadCountAsync();
        Task<NotificationDto?> MarkAsReadAsync(int id);
        Task<int> MarkAllAdminAsReadAsync();
        Task CreateNotificationAsync(string type, string message, string targetRole);
    }
}
