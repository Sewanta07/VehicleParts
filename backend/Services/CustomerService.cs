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
            var customer = new Models.Customer
            {
                FullName = dto.FullName,
                Phone = dto.Phone,
                Email = dto.Email,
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