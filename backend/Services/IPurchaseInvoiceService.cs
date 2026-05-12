using System.Collections.Generic;
using System.Threading.Tasks;
using VehicleParts.DTOs.Purchases;

namespace VehicleParts.Services
{
    public interface IPurchaseInvoiceService
    {
        Task<PurchaseInvoiceDto> CreatePurchaseInvoiceAsync(CreatePurchaseInvoiceRequest request, int adminId);
        Task<List<PurchaseInvoiceDto>> GetAllAsync();
        Task<PurchaseInvoiceDto?> GetByIdAsync(int id);
    }
}
