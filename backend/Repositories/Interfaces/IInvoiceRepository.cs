using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories {
public interface IInvoiceRepository {
  Task<List<Invoice>> GetAllAsync();
  Task<Invoice?> GetByIdAsync(int id);
  Task<List<Invoice>> GetByCustomerIdAsync(int customerId);
  Task<Invoice> CreateAsync(Invoice invoice);
  Task<Invoice> UpdateAsync(Invoice invoice);
}
}
