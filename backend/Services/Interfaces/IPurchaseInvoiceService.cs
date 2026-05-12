using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Purchases;

namespace VehicleParts.Services
{
    public interface IPurchaseInvoiceService
    {
        Task<List<PurchaseInvoiceDto>> GetAllAsync();
        Task<PurchaseInvoiceDto?> GetByIdAsync(int id);
        Task<PurchaseInvoiceDto> CreateAsync(CreatePurchaseInvoiceDto dto, int adminId);
    }
}
