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

        public async Task<List<NotificationDto>> GetNotificationsByRoleAsync(string role, int? userId = null)
        {
            var notifications = await _notificationRepository.GetByRoleAsync(role, userId);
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

        public async Task<int> GetUnreadCountByRoleAsync(string role, int? userId = null)
        {
            return await _notificationRepository.GetUnreadCountByRoleAsync(role, userId);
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

        public async Task<int> MarkAllAsReadByRoleAsync(string role, int? userId = null)
        {
            var unread = await _notificationRepository.GetUnreadByRoleAsync(role, userId);
            unread.ForEach(n => n.IsRead = true);
            await _notificationRepository.SaveChangesAsync();
            return unread.Count;
        }

        public async Task CreateNotificationAsync(string type, string message, string targetRole, int? userId = null)
        {
            var notification = new VehicleParts.Models.Notification
            {
                Type = type,
                Message = message,
                TargetRole = targetRole,
                IsRead = false,
                CreatedAt = System.DateTime.UtcNow,
                UserId = userId
            };
            await _notificationRepository.AddAsync(notification);
            await _notificationRepository.SaveChangesAsync();
        }

        public async Task CreateNotificationIfNotExistsAsync(string type, string message, string targetRole, int? userId = null, int withinMinutes = 60)
        {
            var shortMessage = message.Length > 200 ? message.Substring(0, 200) : message;
            var exists = await _notificationRepository.ExistsRecentAsync(type, shortMessage, withinMinutes);
            if (exists) return;

            var notification = new VehicleParts.Models.Notification
            {
                Type = type,
                Message = message,
                TargetRole = targetRole,
                IsRead = false,
                CreatedAt = System.DateTime.UtcNow,
                UserId = userId
            };
            await _notificationRepository.AddAsync(notification);
            await _notificationRepository.SaveChangesAsync();
        }
    }
}
