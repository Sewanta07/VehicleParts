using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories.Interfaces
{
    public interface INotificationRepository
    {
        Task<List<Notification>> GetByRoleAsync(string role, int? userId = null);
        Task<int> GetUnreadCountByRoleAsync(string role, int? userId = null);
        Task<Notification?> GetByIdAsync(int id);
        Task<List<Notification>> GetUnreadByRoleAsync(string role, int? userId = null);
        Task SaveChangesAsync();
        Task AddAsync(Notification notification);
        Task<bool> ExistsRecentAsync(string type, string containsMessage, int withinMinutes);
    }
}
