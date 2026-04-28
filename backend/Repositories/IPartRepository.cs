using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    /// <summary>Repository interface for part-specific queries including filtering.</summary>
    public interface IPartRepository : IRepository<Part>
    {
        /// <summary>Returns parts with optional category, vendor, and low-stock filters.</summary>
        Task<IEnumerable<Part>> GetWithFiltersAsync(string? category, int? vendorId, bool? lowStock);

        /// <summary>Returns parts with vendor navigation property included.</summary>
        Task<IEnumerable<Part>> GetAllWithVendorAsync();
    }
}
