using System;
using System.Collections.Generic;

namespace VehicleParts.DTOs.Customer
{
    public class CustomerSearchResultDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public decimal CreditBalance { get; set; }
        public decimal TotalSpent { get; set; }
        public DateTime RegisteredAt { get; set; }
        public List<VehicleSummaryDto> Vehicles { get; set; } = new();
    }

    public class VehicleSummaryDto
    {
        public string VehicleNumber { get; set; } = string.Empty;
        public string Make { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public int Year { get; set; }
    }
}
