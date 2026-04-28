using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;

namespace VehicleParts.Repositories
{
    /// <summary>Generic EF Core implementation of the repository pattern.</summary>
    public class Repository<T> : IRepository<T> where T : class
    {
        protected readonly AppDbContext _context;
        protected readonly DbSet<T> _dbSet;

        public Repository(AppDbContext context)
        {
            _context = context;
            _dbSet = context.Set<T>();
        }

        /// <summary>Returns all entities.</summary>
        public async Task<IEnumerable<T>> GetAllAsync()
        {
            return await _dbSet.ToListAsync();
        }

        /// <summary>Returns a single entity by primary key.</summary>
        public async Task<T?> GetByIdAsync(int id)
        {
            return await _dbSet.FindAsync(id);
        }

        /// <summary>Returns entities matching the predicate.</summary>
        public async Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate)
        {
            return await _dbSet.Where(predicate).ToListAsync();
        }

        /// <summary>Adds a new entity.</summary>
        public async Task AddAsync(T entity)
        {
            await _dbSet.AddAsync(entity);
        }

        /// <summary>Updates an existing entity.</summary>
        public void Update(T entity)
        {
            _dbSet.Update(entity);
        }

        /// <summary>Removes an entity.</summary>
        public void Delete(T entity)
        {
            _dbSet.Remove(entity);
        }

        /// <summary>Saves all pending changes.</summary>
        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }
    }
}
