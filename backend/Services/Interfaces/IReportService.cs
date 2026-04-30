using System;
using System.Threading.Tasks;
using VehicleParts.DTOs.Reports;

namespace VehicleParts.Services {
public interface IReportService {
  Task<FinancialReportDto> GetDailyReportAsync(DateTime date);
  Task<FinancialReportDto> GetMonthlyReportAsync(int year, int month);
  Task<FinancialReportDto> GetYearlyReportAsync(int year);
}
}
