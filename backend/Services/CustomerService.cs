using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using VehicleParts.Data;
using VehicleParts.DTOs.Customer;
using VehicleParts.Models;
using VehicleParts.Repositories;

namespace VehicleParts.Services
{
    public class CustomerService
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IServiceProvider _serviceProvider;
        private readonly IWebHostEnvironment _environment;

        public CustomerService(ICustomerRepository customerRepository, IServiceProvider serviceProvider, IWebHostEnvironment environment)
        {
            _customerRepository = customerRepository;
            _serviceProvider = serviceProvider;
            _environment = environment;
        }
        
        private AppDbContext GetDb() => _serviceProvider.GetRequiredService<AppDbContext>();

        public async Task<List<CustomerDto>> GetAllCustomers()
        {
            var customers = await _customerRepository.GetAllAsync();
            return customers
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
                .ToList();
        }

        public async Task<CustomerWithVehicleDto?> GetCustomerById(int id)
        {
            var customer = await _customerRepository.GetByIdAsync(id);
            if (customer == null) return null;
            return await BuildCustomerWithVehicle(customer);
        }

        public async Task<CustomerWithVehicleDto> CreateCustomerWithVehicle(CreateCustomerDto dto, int staffId)
        {
            var db = GetDb();
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
            var normalizedName = dto.FullName.Trim();

            if (await db.Users.AnyAsync(u => u.Email.ToLower() == normalizedEmail))
                throw new Exception("Email already exists.");

            var allCustomers = await _customerRepository.GetAllAsync();
            if (allCustomers.Any(c => c.Email.ToLower() == normalizedEmail))
                throw new Exception("Customer email already exists.");

            await using var transaction = await db.Database.BeginTransactionAsync();
            try
            {
                var user = new User
                {
                    FullName = normalizedName,
                    Email = normalizedEmail,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                    Role = UserRole.Customer,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };
                await db.Users.AddAsync(user);

                var customer = new Customer
                {
                    FullName = normalizedName,
                    Phone = dto.Phone,
                    Email = normalizedEmail,
                    Address = dto.Address,
                    RegisteredByStaffId = staffId,
                    CreatedAt = DateTime.UtcNow
                };
                await _customerRepository.AddAsync(customer);
                await db.SaveChangesAsync(); // Save to get customer.Id

                if (dto.Vehicles != null && dto.Vehicles.Any())
                {
                    foreach (var vehicleDto in dto.Vehicles)
                    {
                        var vehicle = new Vehicle
                        {
                            CustomerId = customer.Id,
                            Make = vehicleDto.Make,
                            Model = vehicleDto.Model,
                            Year = vehicleDto.Year,
                            VehicleNumber = vehicleDto.VehicleNumber,
                            CreatedAt = DateTime.UtcNow
                        };
                        await db.Vehicles.AddAsync(vehicle);
                    }
                }
                
                await db.SaveChangesAsync();
                await transaction.CommitAsync();

                return await BuildCustomerWithVehicle(customer);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<CustomerDto?> UpdateCustomer(int id, UpdateCustomerDto dto)
        {
            var customer = await _customerRepository.GetByIdAsync(id);
            if (customer == null) return null;
            customer.FullName = dto.FullName;
            customer.Phone = dto.Phone;
            customer.Email = dto.Email;
            customer.Address = dto.Address;
            customer.CreditBalance = dto.CreditBalance;
            _customerRepository.Update(customer);
            await _customerRepository.SaveChangesAsync();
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
            var db = GetDb();
            query = query?.ToLower() ?? "";
            var allCustomers = await _customerRepository.GetAllAsync();
            var customers = allCustomers
                .Where(c =>
                    c.FullName.ToLower().Contains(query) ||
                    c.Phone.ToLower().Contains(query) ||
                    c.Email.ToLower().Contains(query) ||
                    c.Id.ToString().Contains(query) ||
                    db.Vehicles.Any(v => v.CustomerId == c.Id && v.VehicleNumber.ToLower().Contains(query))
                )
                .ToList();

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
                Vehicles = db.Vehicles.Where(v => v.CustomerId == c.Id).Select(v => new VehicleDto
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

        public async Task<List<CustomerWithVehicleDto>> SearchCustomers(string? query, string? vehicleNumber, string? phone, int? customerId)
        {
            var db = GetDb();
            var customersList = await _customerRepository.GetAllAsync();
            IEnumerable<Customer> customersQuery = customersList;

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
                var vehicleCustomerIds = await db.Vehicles
                    .Where(v => v.VehicleNumber.ToLower().Contains(loweredVehicle))
                    .Select(v => v.CustomerId)
                    .Distinct()
                    .ToListAsync();

                customersQuery = customersQuery.Where(c => vehicleCustomerIds.Contains(c.Id));
            }
            else if (!string.IsNullOrWhiteSpace(phone))
            {
                var loweredPhone = phone.ToLower();
                customersQuery = customersQuery.Where(c => (c.Phone ?? string.Empty).ToLower().Contains(loweredPhone));
            }
            else if (customerId.HasValue)
            {
                customersQuery = customersQuery.Where(c => c.Id == customerId.Value);
            }

            var customers = customersQuery.ToList();
            var results = new List<CustomerWithVehicleDto>();
            foreach (var customer in customers)
            {
                results.Add(await BuildCustomerWithVehicle(customer));
            }

            return results;
        }

        public async Task<object?> GetCustomerHistory(int customerId)
        {
            var db = GetDb();
            var customer = await _customerRepository.GetByIdAsync(customerId);
            if (customer == null) return null;
            var vehicles = await db.Vehicles.Where(v => v.CustomerId == customerId).ToListAsync();
            var invoices = await db.Invoices
                .Where(i => i.CustomerId == customerId)
                .Include(i => i.Items)
                .ThenInclude(ii => ii.Part)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
            
            var appointments = await db.Appointments
                .Where(a => a.CustomerId == customerId)
                .OrderByDescending(a => a.AppointmentDate)
                .ToListAsync();

            return new { customer, vehicles, invoices, appointments, customer.CreditBalance };
        }

        public async Task<object> GetMyHistory(string email)
        {
            var db = GetDb();
            var allCustomers = await _customerRepository.GetAllAsync();
            var customer = allCustomers.FirstOrDefault(c => c.Email == email);
            if (customer == null) return new { invoices = new List<object>(), appointments = new List<object>(), vehicles = new List<object>() };
            var invoices = await db.Invoices
                .Where(i => i.CustomerId == customer.Id)
                .Include(i => i.Items)
                .ThenInclude(ii => ii.Part)
                .OrderByDescending(i => i.Date)
                .ToListAsync();
            var appointments = await db.Appointments
                .Where(a => a.CustomerId == customer.Id)
                .OrderByDescending(a => a.AppointmentDate)
                .ToListAsync();
            var vehicles = await db.Vehicles
                .Where(v => v.CustomerId == customer.Id)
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
            return new { invoices, appointments, vehicles };
        }

        public async Task<List<VehicleDto>> GetVehicles(int customerId)
        {
            var db = GetDb();
            return await db.Vehicles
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

        public async Task<VehicleDto> AddVehicle(int customerId, CreateVehicleDto dto)
        {
            var db = GetDb();
            var customer = await _customerRepository.GetByIdAsync(customerId);
            if (customer == null)
            {
                throw new Exception("Customer not found.");
            }

            var duplicate = await db.Vehicles.AnyAsync(v => v.VehicleNumber.ToLower() == dto.VehicleNumber.ToLower());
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

            await db.Vehicles.AddAsync(vehicle);
            await db.SaveChangesAsync();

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

        public async Task<bool> RemoveVehicle(int customerId, int vehicleId)
        {
            var db = GetDb();
            var vehicle = await db.Vehicles.FirstOrDefaultAsync(v => v.Id == vehicleId && v.CustomerId == customerId);
            if (vehicle == null)
            {
                return false;
            }

            db.Vehicles.Remove(vehicle);
            await db.SaveChangesAsync();
            return true;
        }

        public async Task<VehicleDto?> UpdateVehicle(int customerId, int vehicleId, CreateVehicleDto dto)
        {
            var db = GetDb();
            var vehicle = await db.Vehicles.FirstOrDefaultAsync(v => v.Id == vehicleId && v.CustomerId == customerId);
            if (vehicle == null) return null;

            // If vehicle number changes, ensure no duplicate
            if (!string.Equals(vehicle.VehicleNumber, dto.VehicleNumber, System.StringComparison.OrdinalIgnoreCase))
            {
                var exists = await db.Vehicles.AnyAsync(v => v.VehicleNumber.ToLower() == dto.VehicleNumber.ToLower() && v.Id != vehicleId);
                if (exists) throw new Exception("Vehicle number already exists.");
            }

            vehicle.Make = dto.Make;
            vehicle.Model = dto.Model;
            vehicle.Year = dto.Year;
            vehicle.VehicleNumber = dto.VehicleNumber;

            await db.SaveChangesAsync();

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

        public async Task<object> GetPurchaseHistory(int customerId)
        {
            var db = GetDb();
            var purchases = await db.Invoices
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

        public async Task<object> GetAppointmentHistory(int customerId)
        {
            var db = GetDb();
            var appointments = await db.Appointments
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

        public async Task<CustomerWithVehicleDto?> UpdateCustomerProfileImage(int customerId, IFormFile file)
        {
            var db = GetDb();
            var customer = await _customerRepository.GetByIdAsync(customerId);
            if (customer == null)
            {
                return null;
            }

            var user = await db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == customer.Email.ToLower());
            if (user == null)
            {
                throw new Exception("Linked user account not found for customer.");
            }

            user.ImageUrl = await SaveProfileImageAsync(file);
            await db.SaveChangesAsync();

            return await BuildCustomerWithVehicle(customer);
        }

        private async Task<CustomerWithVehicleDto> BuildCustomerWithVehicle(Models.Customer customer)
        {
            var db = GetDb();
            var userImageUrl = await db.Users
                .Where(u => u.Email.ToLower() == customer.Email.ToLower())
                .Select(u => u.ImageUrl)
                .FirstOrDefaultAsync() ?? string.Empty;

            return new CustomerWithVehicleDto
            {
                Id = customer.Id,
                FullName = customer.FullName,
                Phone = customer.Phone,
                Email = customer.Email,
                Address = customer.Address,
                ImageUrl = userImageUrl,
                CreditBalance = customer.CreditBalance,
                CreatedAt = customer.CreatedAt,
                RegisteredByStaffId = customer.RegisteredByStaffId,
                Vehicles = await db.Vehicles.Where(v => v.CustomerId == customer.Id).Select(v => new VehicleDto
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

        private async Task<string> SaveProfileImageAsync(IFormFile file)
        {
            var webRootPath = string.IsNullOrWhiteSpace(_environment.WebRootPath)
                ? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot")
                : _environment.WebRootPath;

            var uploadsDirectory = Path.Combine(webRootPath, "uploads", "profile-images");
            Directory.CreateDirectory(uploadsDirectory);

            var fileExtension = Path.GetExtension(file.FileName);
            if (string.IsNullOrWhiteSpace(fileExtension))
            {
                fileExtension = ".png";
            }

            var fileName = $"{Guid.NewGuid():N}{fileExtension}";
            var filePath = Path.Combine(uploadsDirectory, fileName);

            await using var stream = File.Create(filePath);
            await file.CopyToAsync(stream);

            return $"/uploads/profile-images/{fileName}";
        }
    }
}