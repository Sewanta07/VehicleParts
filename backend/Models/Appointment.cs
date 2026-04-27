using System;

namespace VehicleParts.Models
{
    public class Appointment
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public DateTime Date { get; set; }
        public string ServiceType { get; set; }
        public string Status { get; set; }
        public Customer Customer { get; set; }
    }
}
