using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.DTOs.Notifications;
using VehicleParts.Repositories.Interfaces;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository _notificationRepository;

        public NotificationService(INotificationRepository notificationRepository)
        {
            _notificationRepository = notificationRepository;
        }

        public async Task<List<NotificationDto>> GetNotificationsByRoleAsync(string role)
        {
            var notifications = await _notificationRepository.GetByRoleAsync(role);
            return notifications.Select(n => new NotificationDto
            {
                Id = n.Id,
                Type = n.Type,
                Message = n.Message,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt,
                TargetRole = n.TargetRole
            }).ToList();
        }

        public async Task<int> GetUnreadCountByRoleAsync(string role)
        {
            return await _notificationRepository.GetUnreadCountByRoleAsync(role);
        }

        public async Task<NotificationDto?> MarkAsReadAsync(int id)
        {
            var notification = await _notificationRepository.GetByIdAsync(id);
            if (notification == null) return null;

            notification.IsRead = true;
            await _notificationRepository.SaveChangesAsync();

            return new NotificationDto
            {
                Id = notification.Id,
                Type = notification.Type,
                Message = notification.Message,
                IsRead = notification.IsRead,
                CreatedAt = notification.CreatedAt,
                TargetRole = notification.TargetRole
            };
        }

        public async Task<int> MarkAllAsReadByRoleAsync(string role)
        {
            var unread = await _notificationRepository.GetUnreadByRoleAsync(role);
            unread.ForEach(n => n.IsRead = true);
            await _notificationRepository.SaveChangesAsync();
            return unread.Count;
        }

        public async Task CreateNotificationAsync(string type, string message, string targetRole)
        {
            var notification = new VehicleParts.Models.Notification
            {
                Type = type,
                Message = message,
                TargetRole = targetRole,
                IsRead = false,
                CreatedAt = System.DateTime.UtcNow
            };
            await _notificationRepository.AddAsync(notification);
            await _notificationRepository.SaveChangesAsync();
        }
    }
}
