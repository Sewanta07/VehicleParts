using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using VehicleParts.Data;
using VehicleParts.Models;
using VehicleParts.Repositories.Interfaces;

namespace VehicleParts.Repositories
{
    public class ReviewRepository : IReviewRepository
    {
        private readonly AppDbContext _db;

        public ReviewRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<Review>> GetAllAsync()
        {
            return await _db.Reviews.Include(r => r.Customer).OrderByDescending(r => r.CreatedAt).ToListAsync();
        }

        public async Task<Review?> GetByIdAsync(int id)
        {
            return await _db.Reviews.Include(r => r.Customer).FirstOrDefaultAsync(r => r.Id == id);
        }

        public async Task AddAsync(Review review)
        {
            await _db.Reviews.AddAsync(review);
        }

        public void Remove(Review review)
        {
            _db.Reviews.Remove(review);
        }

        public async Task SaveChangesAsync()
        {
            await _db.SaveChangesAsync();
        }
    }
}
