using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories.Interfaces
{
    public interface INotificationRepository
    {
        Task<List<Notification>> GetByRoleAsync(string role);
        Task<int> GetUnreadCountByRoleAsync(string role);
        Task<Notification?> GetByIdAsync(int id);
        Task<List<Notification>> GetUnreadByRoleAsync(string role);
        Task SaveChangesAsync();
        Task AddAsync(Notification notification);
    }
}
