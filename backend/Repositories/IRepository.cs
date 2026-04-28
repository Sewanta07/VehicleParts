using System.Linq.Expressions;

namespace VehicleParts.Repositories
{
    /// <summary>Generic repository interface for CRUD operations on any entity.</summary>
    public interface IRepository<T> where T : class
    {
        /// <summary>Returns all entities of type T.</summary>
        Task<IEnumerable<T>> GetAllAsync();

        /// <summary>Returns a single entity by its primary key.</summary>
        Task<T?> GetByIdAsync(int id);

        /// <summary>Returns entities matching the given predicate.</summary>
        Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate);

        /// <summary>Adds a new entity to the database.</summary>
        Task AddAsync(T entity);

        /// <summary>Updates an existing entity.</summary>
        void Update(T entity);

        /// <summary>Removes an entity from the database.</summary>
        void Delete(T entity);

        /// <summary>Persists all pending changes to the database.</summary>
        Task<int> SaveChangesAsync();
    }
}
