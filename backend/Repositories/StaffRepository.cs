using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories
{
    public class StaffRepository : IStaffRepository
    {
        private readonly AppDbContext _db;
        public StaffRepository(AppDbContext db) { _db = db; }

        public async Task<Staff?> GetByIdAsync(int id)
            => await _db.Staffs.Include(s => s.User).FirstOrDefaultAsync(s => s.Id == id);

        public async Task<Staff?> GetByEmailAsync(string email)
            => await _db.Staffs.Include(s => s.User).FirstOrDefaultAsync(s => s.User.Email == email);

        public async Task<List<Staff>> GetAllAsync(bool? isActive = null)
        {
            var query = _db.Staffs.Include(s => s.User).AsQueryable();
            if (isActive.HasValue)
                query = query.Where(s => s.User.IsActive == isActive.Value);
            return await query.OrderByDescending(s => s.Id).ToListAsync();
        }

        public async Task AddAsync(Staff staff)
        {
            await _db.Staffs.AddAsync(staff);
        }

        public Task UpdateAsync(Staff staff)
        {
            _db.Staffs.Update(staff);
            return Task.CompletedTask;
        }

        public async Task<int> CountAsync()
        {
            return await _db.Staffs.CountAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _db.SaveChangesAsync();
        }
    }
}
