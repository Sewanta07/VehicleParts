using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.CustomerReports;

namespace VehicleParts.Services.Interfaces
{
    public interface ICustomerReportService
    {
        Task<List<RegularCustomerDto>> GetRegularCustomersAsync();
        Task<List<HighSpenderDto>> GetHighSpendersAsync();
        Task<List<PendingCreditDto>> GetPendingCreditsAsync();
    }
}
