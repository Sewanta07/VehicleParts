using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    public interface IPurchaseInvoiceRepository
    {
        Task<PurchaseInvoice?> GetByIdAsync(int id);
        Task<List<PurchaseInvoice>> GetAllAsync();
        Task AddAsync(PurchaseInvoice invoice);
        Task SaveChangesAsync();
    }
}
