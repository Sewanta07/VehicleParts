using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    /// <summary>Repository interface for customer-specific queries.</summary>
    public interface ICustomerRepository : IRepository<Customer>
    {
        /// <summary>Searches customers by name, phone, email, ID, or vehicle number.</summary>
        Task<IEnumerable<Customer>> SearchAsync(string query);

        /// <summary>Returns customer with vehicles loaded.</summary>
        Task<Customer?> GetWithVehiclesAsync(int id);
    }
}
