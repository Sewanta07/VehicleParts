using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VehicleParts.Data;
using VehicleParts.Models;

namespace VehicleParts.Repositories {
  public class UserRepository : IUserRepository {
    private readonly AppDbContext _db;
    public UserRepository(AppDbContext db) { _db = db; }

    public async Task<List<User>> GetAllAsync() =>
      await _db.Users.ToListAsync();

    public async Task<User?> GetByIdAsync(int id) =>
      await _db.Users.FindAsync(id);

    public async Task<User?> GetByEmailAsync(string email) =>
      await _db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());

    public async Task<User> CreateAsync(User user) {
      _db.Users.Add(user);
      await _db.SaveChangesAsync();
      return user;
    }

    public async Task<User> UpdateAsync(User user) {
      _db.Users.Update(user);
      await _db.SaveChangesAsync();
      return user;
    }

    public async Task<bool> DeleteAsync(int id) {
      var user = await _db.Users.FindAsync(id);
      if (user == null) return false;
      _db.Users.Remove(user);
      await _db.SaveChangesAsync();
      return true;
    }
  }
}
