using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.Data;
using VehicleParts.Models;
using VehicleParts.Repositories.Interfaces;

namespace VehicleParts.Repositories
{
    public class PartRequestRepository : IPartRequestRepository
    {
        private readonly AppDbContext _db;

        public PartRequestRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<PartRequest>> GetAllAsync()
        {
            return await _db.PartRequests.Include(pr => pr.Customer).OrderByDescending(pr => pr.RequestedAt).ToListAsync();
        }

        public async Task<List<PartRequest>> GetByCustomerIdAsync(int customerId)
        {
            return await _db.PartRequests.Where(pr => pr.CustomerId == customerId).OrderByDescending(pr => pr.RequestedAt).ToListAsync();
        }

        public async Task<PartRequest?> GetByIdAsync(int id)
        {
            return await _db.PartRequests.FirstOrDefaultAsync(pr => pr.Id == id);
        }

        public async Task AddAsync(PartRequest request)
        {
            await _db.PartRequests.AddAsync(request);
        }

        public async Task SaveChangesAsync()
        {
            await _db.SaveChangesAsync();
        }
    }
}
