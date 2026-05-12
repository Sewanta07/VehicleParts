using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories {
public class VendorRepository : IVendorRepository {
  private readonly AppDbContext _db;
  public VendorRepository(AppDbContext db) { _db = db; }

  public async Task<List<Vendor>> GetAllAsync() =>
    await _db.Vendors.ToListAsync();

  public async Task<Vendor?> GetByIdAsync(int id) =>
    await _db.Vendors.FindAsync(id);

  public async Task<Vendor> CreateAsync(Vendor vendor) {
    _db.Vendors.Add(vendor);
    await _db.SaveChangesAsync();
    return vendor;
  }

  public async Task<Vendor> UpdateAsync(Vendor vendor) {
    _db.Vendors.Update(vendor);
    await _db.SaveChangesAsync();
    return vendor;
  }

  public async Task<bool> DeleteAsync(int id) {
    var vendor = await _db.Vendors.FindAsync(id);
    if (vendor == null) return false;
    _db.Vendors.Remove(vendor);
    await _db.SaveChangesAsync();
    return true;
  }
}
}
