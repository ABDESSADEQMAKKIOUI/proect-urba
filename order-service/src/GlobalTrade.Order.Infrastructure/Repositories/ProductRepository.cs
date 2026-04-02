using GlobalTrade.Order.Application.Interfaces;
using GlobalTrade.Order.Domain.Entities;
using GlobalTrade.Order.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
namespace GlobalTrade.Order.Infrastructure.Repositories;
public class ProductRepository : IProductRepository
{
    private readonly OrderDbContext _db;
    public ProductRepository(OrderDbContext db) => _db = db;

    public async Task<IEnumerable<Product>> GetAllAsync() =>
        await _db.Products.OrderBy(p => p.Name).ToListAsync();

    public async Task<Product?> GetByIdAsync(int id) =>
        await _db.Products.FindAsync(id);

    public async Task AddAsync(Product product) { _db.Products.Add(product); await _db.SaveChangesAsync(); }
    public async Task UpdateAsync(Product product) { _db.Products.Update(product); await _db.SaveChangesAsync(); }
    public async Task DeleteAsync(Product product) { _db.Products.Remove(product); await _db.SaveChangesAsync(); }
}
