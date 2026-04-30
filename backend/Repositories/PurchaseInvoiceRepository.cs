using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    public class PurchaseInvoiceRepository : IPurchaseInvoiceRepository
    {
        private readonly AppDbContext _db;

        public PurchaseInvoiceRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<PurchaseInvoice>> GetAllAsync()
        {
            return await _db.PurchaseInvoices
                .Include(p => p.Vendor)
                .Include(p => p.Items).ThenInclude(i => i.Part)
                .OrderByDescending(p => p.Date)
                .ToListAsync();
        }

        public async Task<PurchaseInvoice?> GetByIdAsync(int id)
        {
            return await _db.PurchaseInvoices
                .Include(p => p.Vendor)
                .Include(p => p.Items).ThenInclude(i => i.Part)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task AddAsync(PurchaseInvoice invoice)
        {
            await _db.PurchaseInvoices.AddAsync(invoice);
        }

        public async Task SaveChangesAsync()
        {
            await _db.SaveChangesAsync();
        }
    }
}
