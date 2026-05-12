using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories {
public class InvoiceRepository : IInvoiceRepository {
  private readonly AppDbContext _db;
  public InvoiceRepository(AppDbContext db) { _db = db; }

  public async Task<List<Invoice>> GetAllAsync() =>
    await _db.Invoices.Include(i => i.Items).ThenInclude(x => x.Part)
      .Include(i => i.Customer).ToListAsync();

  public async Task<Invoice?> GetByIdAsync(int id) =>
    await _db.Invoices.Include(i => i.Items).ThenInclude(x => x.Part)
      .Include(i => i.Customer).FirstOrDefaultAsync(i => i.Id == id);

  public async Task<List<Invoice>> GetByCustomerIdAsync(int customerId) =>
    await _db.Invoices.Include(i => i.Items).ThenInclude(x => x.Part)
      .Where(i => i.CustomerId == customerId).ToListAsync();

  public async Task<Invoice> CreateAsync(Invoice invoice) {
    _db.Invoices.Add(invoice);
    await _db.SaveChangesAsync();
    return invoice;
  }

  public async Task<Invoice> UpdateAsync(Invoice invoice) {
    _db.Invoices.Update(invoice);
    await _db.SaveChangesAsync();
    return invoice;
  }
}
}
