using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.Data;
using VehicleParts.Models;
using VehicleParts.Repositories.Interfaces;

namespace VehicleParts.Repositories
{
    public class NotificationRepository : INotificationRepository
    {
        private readonly AppDbContext _db;

        public NotificationRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<Notification>> GetByRoleAsync(string role)
        {
            return await _db.Notifications
                .Where(n => n.TargetRole == role)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();
        }

        public async Task<int> GetUnreadCountByRoleAsync(string role)
        {
            return await _db.Notifications
                .Where(n => n.TargetRole == role && !n.IsRead)
                .CountAsync();
        }

        public async Task<Notification?> GetByIdAsync(int id)
        {
            return await _db.Notifications.FirstOrDefaultAsync(n => n.Id == id);
        }

        public async Task<List<Notification>> GetUnreadByRoleAsync(string role)
        {
            return await _db.Notifications
                .Where(n => n.TargetRole == role && !n.IsRead)
                .ToListAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _db.SaveChangesAsync();
        }

        public async Task AddAsync(Notification notification)
        {
            await _db.Notifications.AddAsync(notification);
        }
    }
}
