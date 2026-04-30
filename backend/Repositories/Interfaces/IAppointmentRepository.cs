using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories.Interfaces
{
    public interface IAppointmentRepository
    {
        Task<List<Appointment>> GetAllAsync();
        Task<List<Appointment>> GetByCustomerIdAsync(int customerId);
        Task<Appointment?> GetByIdAsync(int id);
        Task AddAsync(Appointment appointment);
        Task SaveChangesAsync();
    }
}
