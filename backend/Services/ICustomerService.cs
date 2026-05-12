using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Customer;

namespace VehicleParts.Services
{
    public interface ICustomerService
    {
        Task<List<CustomerSearchResultDto>> SearchCustomersAsync(string? query = null, string? vehicleNumber = null, string? phone = null, int? customerId = null);
    }
}
