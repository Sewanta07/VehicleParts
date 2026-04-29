using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.DTOs.Customer;
using VehicleParts.Models;

namespace VehicleParts.Services
{
    public class CustomerService
    {
        private readonly AppDbContext _db;
        public CustomerService(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<CustomerDto>> GetAllCustomers()
        {
            return await _db.Customers
                .OrderByDescending(c => c.CreatedAt)
                .Select(c => new CustomerDto
                {
                    Id = c.Id,
                    FullName = c.FullName,
                    Phone = c.Phone,
                    Email = c.Email,
                    Address = c.Address,
                    CreditBalance = c.CreditBalance,
                    CreatedAt = c.CreatedAt,
                    RegisteredByStaffId = c.RegisteredByStaffId
                })
                .ToListAsync();
        }

        public async Task<CustomerWithVehicleDto?> GetCustomerById(int id)
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Id == id);
            if (customer == null) return null;
            return await BuildCustomerWithVehicle(customer);
        }

        public async Task<CustomerWithVehicleDto> CreateCustomerWithVehicle(CreateCustomerDto dto, int staffId)
        {
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedName = dto.FullName.Trim();

            if (await _db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail))
            {
                throw new Exception("Email already exists.");
            }

            if (await _db.Customers.AnyAsync(c => c.Email.ToLower() == normalizedEmail))
            {
                throw new Exception("Customer email already exists.");
            }

            await using var transaction = await _db.Database.BeginTransactionAsync();

            var user = new User
            {
                FullName = normalizedName,
                Email = normalizedEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = UserRole.Customer,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };
            await _db.Users.AddAsync(user);

            var customer = new Models.Customer
            {
                FullName = normalizedName,
                Phone = dto.Phone,
                Email = normalizedEmail,
                Address = dto.Address,
                RegisteredByStaffId = staffId,
                CreatedAt = DateTime.UtcNow
            };
            await _db.Customers.AddAsync(customer);
            await _db.SaveChangesAsync();

            var vehicle = new Vehicle
            {
                CustomerId = customer.Id,
                Make = dto.Vehicle.Make,
                Model = dto.Vehicle.Model,
                Year = dto.Vehicle.Year,
                VehicleNumber = dto.Vehicle.VehicleNumber,
                CreatedAt = DateTime.UtcNow
            };
            await _db.Vehicles.AddAsync(vehicle);
            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            return await BuildCustomerWithVehicle(customer);
        }

        public async Task<CustomerDto?> UpdateCustomer(int id, UpdateCustomerDto dto)
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Id == id);
            if (customer == null) return null;
            customer.FullName = dto.FullName;
            customer.Phone = dto.Phone;
            customer.Email = dto.Email;
            customer.Address = dto.Address;
            customer.CreditBalance = dto.CreditBalance;
            await _db.SaveChangesAsync();
            return new CustomerDto
            {
                Id = customer.Id,
                FullName = customer.FullName,
                Phone = customer.Phone,
                Email = customer.Email,
                Address = customer.Address,
                CreditBalance = customer.CreditBalance,
                CreatedAt = customer.CreatedAt,
                RegisteredByStaffId = customer.RegisteredByStaffId
            };
        }

        public async Task<List<CustomerWithVehicleDto>> SearchCustomers(string query)
        {
            query = query?.ToLower() ?? "";
            var customers = await _db.Customers
                .Where(c =>
                    c.FullName.ToLower().Contains(query) ||
                    c.Phone.ToLower().Contains(query) ||
                    c.Email.ToLower().Contains(query) ||
                    c.Id.ToString().Contains(query) ||
                    _db.Vehicles.Any(v => v.CustomerId == c.Id && v.VehicleNumber.ToLower().Contains(query))
                )
                .ToListAsync();

            var result = customers.Select(c => new CustomerWithVehicleDto
            {
                Id = c.Id,
                FullName = c.FullName,
                Phone = c.Phone,
                Email = c.Email,
                Address = c.Address,
                CreditBalance = c.CreditBalance,
                CreatedAt = c.CreatedAt,
                RegisteredByStaffId = c.RegisteredByStaffId,
                Vehicles = _db.Vehicles.Where(v => v.CustomerId == c.Id).Select(v => new VehicleDto
                {
                    Id = v.Id,
                    CustomerId = v.CustomerId,
                    Make = v.Make,
                    Model = v.Model,
                    Year = v.Year,
                    VehicleNumber = v.VehicleNumber,
                    CreatedAt = v.CreatedAt
                }).ToList()
            }).ToList();
            return result;
        }

        /// <summary>
        /// Searches customers using explicit query modes for name/email, vehicle number, phone, or id.
        /// </summary>
        public async Task<List<CustomerWithVehicleDto>> SearchCustomers(string? query, string? vehicleNumber, string? phone, int? customerId)
        {
            IQueryable<Customer> customersQuery = _db.Customers;

            if (!string.IsNullOrWhiteSpace(query))
            {
                var loweredQuery = query.ToLower();
                customersQuery = customersQuery.Where(c =>
                    c.FullName.ToLower().Contains(loweredQuery) ||
                    c.Email.ToLower().Contains(loweredQuery));
            }
            else if (!string.IsNullOrWhiteSpace(vehicleNumber))
            {
                var loweredVehicle = vehicleNumber.ToLower();
                var vehicleCustomerIds = await _db.Vehicles
                    .Where(v => v.VehicleNumber.ToLower().Contains(loweredVehicle))
                    .Select(v => v.CustomerId)
                    .Distinct()
                    .ToListAsync();

                customersQuery = customersQuery.Where(c => vehicleCustomerIds.Contains(c.Id));
            }
            else if (!string.IsNullOrWhiteSpace(phone))
            {
                customersQuery = customersQuery.Where(c => c.Phone == phone);
            }
            else if (customerId.HasValue)
            {
                customersQuery = customersQuery.Where(c => c.Id == customerId.Value);
            }

            var customers = await customersQuery.ToListAsync();
            var results = new List<CustomerWithVehicleDto>();
            foreach (var customer in customers)
            {
                results.Add(await BuildCustomerWithVehicle(customer));
            }

            return results;
        }

        public async Task<object?> GetCustomerHistory(int customerId)
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Id == customerId);
            if (customer == null) return null;
            var vehicles = await _db.Vehicles.Where(v => v.CustomerId == customerId).ToListAsync();
            var invoices = await _db.Invoices
                .Where(i => i.CustomerId == customerId)
                .Include(i => i.Items)
                .ThenInclude(ii => ii.Part)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
            return new { customer, vehicles, invoices, customer.CreditBalance };
        }

        public async Task<object> GetMyHistory(string email)
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.Email == email);
            if (customer == null) return new { invoices = new List<object>(), appointments = new List<object>() };
            var invoices = await _db.Invoices
                .Where(i => i.CustomerId == customer.Id)
                .Include(i => i.Items)
                .ThenInclude(ii => ii.Part)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
            var appointments = await _db.Appointments
                .Where(a => a.CustomerId == customer.Id)
                .OrderByDescending(a => a.AppointmentDate)
                .ToListAsync();
            return new { customer, invoices, appointments };
        }

        /// <summary>
        /// Returns all vehicles for a customer.
        /// </summary>
        public async Task<List<VehicleDto>> GetVehicles(int customerId)
        {
            return await _db.Vehicles
                .Where(v => v.CustomerId == customerId)
                .Select(v => new VehicleDto
                {
                    Id = v.Id,
                    CustomerId = v.CustomerId,
                    Make = v.Make,
                    Model = v.Model,
                    Year = v.Year,
                    VehicleNumber = v.VehicleNumber,
                    CreatedAt = v.CreatedAt
                })
                .ToListAsync();
        }

        /// <summary>
        /// Adds a vehicle for a customer while enforcing unique vehicle number.
        /// </summary>
        public async Task<VehicleDto> AddVehicle(int customerId, CreateVehicleDto dto)
        {
            var customerExists = await _db.Customers.AnyAsync(c => c.Id == customerId);
            if (!customerExists)
            {
                throw new Exception("Customer not found.");
            }

            var duplicate = await _db.Vehicles.AnyAsync(v => v.VehicleNumber.ToLower() == dto.VehicleNumber.ToLower());
            if (duplicate)
            {
                throw new Exception("Vehicle number already exists.");
            }

            var vehicle = new Vehicle
            {
                CustomerId = customerId,
                Make = dto.Make,
                Model = dto.Model,
                Year = dto.Year,
                VehicleNumber = dto.VehicleNumber,
                CreatedAt = DateTime.UtcNow
            };

            await _db.Vehicles.AddAsync(vehicle);
            await _db.SaveChangesAsync();

            return new VehicleDto
            {
                Id = vehicle.Id,
                CustomerId = vehicle.CustomerId,
                Make = vehicle.Make,
                Model = vehicle.Model,
                Year = vehicle.Year,
                VehicleNumber = vehicle.VehicleNumber,
                CreatedAt = vehicle.CreatedAt
            };
        }

        /// <summary>
        /// Removes a vehicle owned by a customer.
        /// </summary>
        public async Task<bool> RemoveVehicle(int customerId, int vehicleId)
        {
            var vehicle = await _db.Vehicles.FirstOrDefaultAsync(v => v.Id == vehicleId && v.CustomerId == customerId);
            if (vehicle == null)
            {
                return false;
            }

            _db.Vehicles.Remove(vehicle);
            await _db.SaveChangesAsync();
            return true;
        }

        /// <summary>
        /// Returns purchase history for a customer with invoice item details.
        /// </summary>
        public async Task<object> GetPurchaseHistory(int customerId)
        {
            var purchases = await _db.Invoices
                .Where(i => i.CustomerId == customerId)
                .Include(i => i.Items)
                .ThenInclude(ii => ii.Part)
                .OrderByDescending(i => i.Date)
                .Select(i => new
                {
                    invoiceId = i.Id,
                    date = i.Date,
                    items = i.Items.Select(it => new
                    {
                        partName = it.Part.Name,
                        quantity = it.Quantity,
                        unitPrice = it.UnitPrice
                    }).ToList(),
                    totalAmount = i.TotalAmount,
                    discount = i.DiscountAmount,
                    finalAmount = i.FinalAmount,
                    isPaid = i.IsPaid
                })
                .ToListAsync();

            return purchases;
        }

        /// <summary>
        /// Returns appointment history for a customer.
        /// </summary>
        public async Task<object> GetAppointmentHistory(int customerId)
        {
            var appointments = await _db.Appointments
                .Where(a => a.CustomerId == customerId)
                .OrderByDescending(a => a.AppointmentDate)
                .Select(a => new
                {
                    id = a.Id,
                    appointmentDate = a.AppointmentDate,
                    serviceType = a.ServiceType,
                    status = a.Status.ToString(),
                    notes = a.Notes
                })
                .ToListAsync();

            return appointments;
        }

        private async Task<CustomerWithVehicleDto> BuildCustomerWithVehicle(Models.Customer customer)
        {
            return new CustomerWithVehicleDto
            {
                Id = customer.Id,
                FullName = customer.FullName,
                Phone = customer.Phone,
                Email = customer.Email,
                Address = customer.Address,
                CreditBalance = customer.CreditBalance,
                CreatedAt = customer.CreatedAt,
                RegisteredByStaffId = customer.RegisteredByStaffId,
                Vehicles = await _db.Vehicles.Where(v => v.CustomerId == customer.Id).Select(v => new VehicleDto
                {
                    Id = v.Id,
                    CustomerId = v.CustomerId,
                    Make = v.Make,
                    Model = v.Model,
                    Year = v.Year,
                    VehicleNumber = v.VehicleNumber,
                    CreatedAt = v.CreatedAt
                }).ToListAsync()
            };
        }
    }
}