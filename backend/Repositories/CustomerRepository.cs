using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    /// <summary>EF Core implementation of customer repository with search and vehicle loading.</summary>
    public class CustomerRepository : Repository<Customer>, ICustomerRepository

            /// <summary>
            /// Loads customer with vehicles, sales invoices (with items and parts), and appointments for AI predictions.
            /// </summary>
            public async Task<Customer?> GetCustomerWithFullDetailsAsync(int customerId)
            {
                return await _context.Customers
                    .Include(c => c.User)
                    .Include(c => c.Vehicles)
                    .Include(c => c.SalesInvoices)
                        .ThenInclude(i => i.Items)
                            .ThenInclude(ii => ii.Part)
                    .Include(c => c.Appointments)
                    .FirstOrDefaultAsync(c => c.Id == customerId);
            }
    {
        public CustomerRepository(AppDbContext context) : base(context) { }

        /// <summary>Searches customers across name, phone, email, ID, and vehicle number.</summary>
        public async Task<IEnumerable<Customer>> SearchAsync(string query)
        {
            var q = query?.ToLower() ?? "";
            return await _context.Customers
                .Where(c =>
                    c.FullName.ToLower().Contains(q) ||
                    c.Phone.ToLower().Contains(q) ||
                    c.Email.ToLower().Contains(q) ||
                    c.Id.ToString().Contains(q) ||
                    _context.Vehicles.Any(v => v.CustomerId == c.Id && v.VehicleNumber.ToLower().Contains(q)))
                .ToListAsync();
        }

        /// <summary>Returns customer with vehicles navigation property loaded.</summary>
        public async Task<Customer?> GetWithVehiclesAsync(int id)
        {
            return await _context.Customers
                .Include(c => c.Vehicles)
                .FirstOrDefaultAsync(c => c.Id == id);
        }
    }
}
