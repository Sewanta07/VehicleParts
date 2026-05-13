using System;
using System.Threading.Tasks;
using VehicleParts.DTOs.Reports;

namespace VehicleParts.Services.Interfaces
{
    /// <summary>
    /// Service for generating financial reports.
    /// </summary>
    public interface IFinancialReportService
    {
        /// <summary>
        /// Generates a financial report based on the given type and period.
        /// </summary>
        /// <param name="type">daily | monthly | yearly</param>
        /// <param name="date">Used for daily reports</param>
        /// <param name="month">Used for monthly reports</param>
        /// <param name="year">Used for monthly and yearly reports</param>
        Task<FinancialReportDto> GenerateReportAsync(string type, DateTime? date, int? month, int? year);
        Task<object> GenerateSummaryAsync();
    }
}
