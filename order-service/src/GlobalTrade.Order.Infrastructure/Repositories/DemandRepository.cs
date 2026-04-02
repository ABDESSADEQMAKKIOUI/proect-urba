using GlobalTrade.Order.Application.Interfaces;
using GlobalTrade.Order.Domain.Entities;
using GlobalTrade.Order.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
namespace GlobalTrade.Order.Infrastructure.Repositories;
public class DemandRepository : IDemandRepository
{
    private readonly OrderDbContext _db;
    public DemandRepository(OrderDbContext db) => _db = db;

    public async Task<IEnumerable<Demand>> GetAllAsync() =>
        await _db.Demands.Include(d => d.Product)
            .OrderByDescending(d => d.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Demand>> GetByClientEmailAsync(string email) =>
        await _db.Demands.Include(d => d.Product)
            .Where(d => d.ClientEmail == email)
            .OrderByDescending(d => d.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Demand>> GetPendingQuotesAsync() =>
        await _db.Demands.Include(d => d.Product)
            .Where(d => d.Status == DemandStatus.QuotePending)
            .OrderByDescending(d => d.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Demand>> GetForTransitaireAsync() =>
        await _db.Demands.Include(d => d.Product)
            .Where(d => d.Status >= DemandStatus.QuotePending)
            .OrderByDescending(d => d.CreatedAt).ToListAsync();

    public async Task<Demand?> GetByIdAsync(int id) =>
        await _db.Demands.Include(d => d.Product).FirstOrDefaultAsync(d => d.Id == id);

    public async Task AddAsync(Demand demand) { _db.Demands.Add(demand); await _db.SaveChangesAsync(); }
    public async Task UpdateAsync(Demand demand) { _db.Demands.Update(demand); await _db.SaveChangesAsync(); }

    public async Task<int> GetNextSequenceAsync(int year)
    {
        var count = await _db.Demands.CountAsync(d => d.CreatedAt.Year == year);
        return count + 1;
    }
}
