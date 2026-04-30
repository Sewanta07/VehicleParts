using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    /// <summary>EF Core implementation of part repository with vendor joins and filtering.</summary>
    public class PartRepository : Repository<Part>, IPartRepository
    {
        public PartRepository(AppDbContext context) : base(context) { }

        /// <summary>Returns parts filtered by category, vendor, or low-stock threshold.</summary>
        public async Task<IEnumerable<Part>> GetWithFiltersAsync(string? category, int? vendorId, bool? lowStock)
        {
            var query = _context.Parts.Include(p => p.Vendor).AsQueryable();

            if (!string.IsNullOrEmpty(category))
                query = query.Where(p => p.Category.ToLower() == category.ToLower());

            if (vendorId.HasValue)
                query = query.Where(p => p.VendorId == vendorId.Value);

            if (lowStock == true)
                query = query.Where(p => p.StockQuantity < VehicleParts.Helpers.Constants.LOW_STOCK_THRESHOLD);

            return await query.OrderBy(p => p.Name).ToListAsync();
        }

        /// <summary>Returns all parts with vendor navigation loaded.</summary>
        public async Task<IEnumerable<Part>> GetAllWithVendorAsync()
        {
            return await _context.Parts.Include(p => p.Vendor).OrderBy(p => p.Name).ToListAsync();
        }
    }
}
