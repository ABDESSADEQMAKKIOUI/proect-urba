using GlobalTrade.Order.Application.Interfaces;
using GlobalTrade.Order.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using OrderEntity = GlobalTrade.Order.Domain.Entities.Order;
namespace GlobalTrade.Order.Infrastructure.Repositories;
public class OrderRepository : IOrderRepository
{
    private readonly OrderDbContext _db;
    public OrderRepository(OrderDbContext db) => _db = db;

    public async Task<IEnumerable<OrderEntity>> GetAllAsync() =>
        await _db.Orders.Include(o => o.Lines).ToListAsync();

    public async Task<OrderEntity?> GetByIdAsync(int id) =>
        await _db.Orders.Include(o => o.Lines).FirstOrDefaultAsync(o => o.Id == id);

    public async Task AddAsync(OrderEntity order) { _db.Orders.Add(order); await _db.SaveChangesAsync(); }
    public async Task UpdateAsync(OrderEntity order) { _db.Orders.Update(order); await _db.SaveChangesAsync(); }
    public async Task DeleteAsync(OrderEntity order) { _db.Orders.Remove(order); await _db.SaveChangesAsync(); }

    public async Task<int> GetNextSequenceAsync(int year)
    {
        var count = await _db.Orders.CountAsync(o => o.OrderDate.Year == year);
        return count + 1;
    }
}
