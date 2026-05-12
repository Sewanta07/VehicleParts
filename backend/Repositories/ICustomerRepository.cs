using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    /// <summary>Repository interface for customer-specific queries.</summary>
    public interface ICustomerRepository : IRepository<Customer>
        /// <summary>
        /// Loads customer with vehicles, sales invoices (with items and parts), and appointments for AI predictions.
        /// </summary>
        Task<Customer?> GetCustomerWithFullDetailsAsync(int customerId);
    {
        /// <summary>Searches customers by name or email (ILIKE).</summary>
        Task<List<Customer>> SearchByNameOrEmailAsync(string query);

        /// <summary>Searches customers by vehicle number (ILIKE).</summary>
        Task<List<Customer>> SearchByVehicleNumberAsync(string vehicleNumber);

        /// <summary>Searches customers by phone (exact match).</summary>
        Task<List<Customer>> SearchByPhoneAsync(string phone);

        /// <summary>Searches customers by customer ID (exact match).</summary>
        Task<List<Customer>> SearchByIdAsync(int customerId);

        /// <summary>Returns customer with vehicles loaded.</summary>
        Task<Customer?> GetWithVehiclesAsync(int id);
    }
}
