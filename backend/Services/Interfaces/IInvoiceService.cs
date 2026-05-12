using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Invoices;

namespace VehicleParts.Services {
public interface IInvoiceService {
  Task<List<InvoiceDto>> GetAllInvoicesAsync();
  Task<InvoiceDto?> GetInvoiceByIdAsync(int id);
  Task<List<InvoiceDto>> GetInvoicesByCustomerAsync(int customerId);
  Task<InvoiceDto> CreateInvoiceAsync(CreateInvoiceDto dto, int staffId);
  Task<bool> MarkAsPaidAsync(int id);
}
}
