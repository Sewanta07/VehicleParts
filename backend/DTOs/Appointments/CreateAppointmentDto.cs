namespace VehicleParts.DTOs.Appointments
{
    public class CreateAppointmentDto
    {
        public DateTime AppointmentDate { get; set; }
        public string ServiceType { get; set; } = string.Empty;
        public string TimeSlot { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public int? VehicleId { get; set; }
    }
}
