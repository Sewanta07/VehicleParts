using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    /// <summary>Repository interface for customer-specific queries.</summary>
    public interface ICustomerRepository : IRepository<Customer>
    {
        /// <summary>Searches customers across name, phone, email, ID, and vehicle number.</summary>
        Task<IEnumerable<Customer>> SearchAsync(string query);

        /// <summary>Returns customer with vehicles loaded.</summary>
        Task<Customer?> GetWithVehiclesAsync(int id);

        /// <summary>
        /// Loads customer with vehicles, sales invoices (with items and parts), and appointments for AI predictions.
        /// </summary>
        Task<Customer?> GetCustomerWithFullDetailsAsync(int customerId);
    }
}
