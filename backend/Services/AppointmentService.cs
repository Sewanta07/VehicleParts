using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Appointments;
using VehicleParts.Models;
using VehicleParts.Repositories.Interfaces;
using VehicleParts.Services.Interfaces;

namespace VehicleParts.Services
{
    public class AppointmentService : IAppointmentService
    {
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly INotificationService _notificationService;

        public AppointmentService(IAppointmentRepository appointmentRepository, INotificationService notificationService)
        {
            _appointmentRepository = appointmentRepository;
            _notificationService = notificationService;
        }

        public async Task<List<Appointment>> GetAllAsync()
        {
            return await _appointmentRepository.GetAllAsync();
        }

        public async Task<List<Appointment>> GetByCustomerIdAsync(int customerId)
        {
            return await _appointmentRepository.GetByCustomerIdAsync(customerId);
        }

        public async Task<Appointment> CreateAsync(CreateAppointmentDto dto, int customerId)
        {
            if (dto.AppointmentDate <= DateTime.UtcNow)
                throw new Exception("Appointment date must be in the future");
            if (string.IsNullOrWhiteSpace(dto.ServiceType))
                throw new Exception("Service type is required");

            var appointment = new Appointment
            {
                CustomerId = customerId,
                VehicleId = dto.VehicleId,
                AppointmentDate = dto.AppointmentDate,
                TimeSlot = dto.TimeSlot?.Trim() ?? string.Empty,
                ServiceType = dto.ServiceType.Trim(),
                Notes = dto.Notes?.Trim() ?? string.Empty,
                Status = "Pending",
                Remarks = string.Empty,
                CreatedAt = DateTime.UtcNow
            };

            await _appointmentRepository.AddAsync(appointment);
            await _appointmentRepository.SaveChangesAsync();
            
            await _notificationService.CreateNotificationAsync("Appointment", $"New appointment booked for {appointment.AppointmentDate:d}.", "Admin");
            await _notificationService.CreateNotificationAsync("Appointment", $"New appointment booked for {appointment.AppointmentDate:d}.", "Staff");
            
            return appointment;
        }

        public async Task<Appointment> CancelAsync(int id, int? customerId)
        {
            var appointment = await _appointmentRepository.GetByIdAsync(id);
            if (appointment == null) throw new Exception("Appointment not found");

            if (customerId.HasValue && appointment.CustomerId != customerId.Value)
                throw new UnauthorizedAccessException("You are not authorized to cancel this appointment");

            if (appointment.Status == "Cancelled")
                throw new Exception("Appointment is already cancelled");

            if (appointment.Status == "Completed")
                throw new Exception("Cannot cancel a completed appointment");

            appointment.Status = "Cancelled";
            await _appointmentRepository.SaveChangesAsync();
            
            await _notificationService.CreateNotificationAsync("Appointment", $"An appointment was cancelled by the customer.", "Admin");
            await _notificationService.CreateNotificationAsync("Appointment", $"An appointment was cancelled by the customer.", "Staff");

            return appointment;
        }

        public async Task<Appointment> UpdateStatusAsync(int id, string status)
        {
            var validStatuses = new[] { "Pending", "Approved", "Completed", "Rejected", "Cancelled" };
            if (!Array.Exists(validStatuses, s => s.Equals(status, StringComparison.OrdinalIgnoreCase)))
                throw new Exception($"Invalid status. Valid values: {string.Join(", ", validStatuses)}");

            var appointment = await _appointmentRepository.GetByIdAsync(id);
            if (appointment == null) throw new Exception("Appointment not found");

            appointment.Status = status;
            await _appointmentRepository.SaveChangesAsync();
            
            await _notificationService.CreateNotificationAsync("Appointment", $"Your appointment status has been updated to {status}.", "Customer", appointment.CustomerId);
            
            return appointment;
        }

        public async Task<Appointment> AddRemarksAsync(int id, string remarks)
        {
            var appointment = await _appointmentRepository.GetByIdAsync(id);
            if (appointment == null) throw new Exception("Appointment not found");

            appointment.Remarks = remarks?.Trim() ?? string.Empty;
            await _appointmentRepository.SaveChangesAsync();

            await _notificationService.CreateNotificationAsync(
                "Appointment",
                "Your appointment details were updated. Please check the latest remarks.",
                "Customer",
                appointment.CustomerId);

            return appointment;
        }
    }
}
