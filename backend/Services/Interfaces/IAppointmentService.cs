using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Appointments;
using VehicleParts.Models;

namespace VehicleParts.Services.Interfaces
{
    public interface IAppointmentService
    {
        Task<List<Appointment>> GetAllAsync();
        Task<List<Appointment>> GetByCustomerIdAsync(int customerId);
        Task<Appointment> CreateAsync(CreateAppointmentDto dto, int customerId);
        Task<Appointment> CancelAsync(int id, int? customerId);
        Task<Appointment> UpdateStatusAsync(int id, string status);
        Task<Appointment> AddRemarksAsync(int id, string remarks);
    }
}
