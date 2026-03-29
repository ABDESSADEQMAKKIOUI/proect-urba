using GlobalTrade.Document.Application.Interfaces;
using GlobalTrade.Document.Domain.Entities;
using GlobalTrade.Document.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
namespace GlobalTrade.Document.Infrastructure.Repositories;
public class ExpeditionRepository : IExpeditionRepository
{
    private readonly DocumentDbContext _db;
    public ExpeditionRepository(DocumentDbContext db) => _db = db;
    public async Task<Expedition> AddAsync(Expedition exp) { _db.Expeditions.Add(exp); await _db.SaveChangesAsync(); return exp; }
    public async Task<IEnumerable<Expedition>> GetByOrderIdAsync(int orderId) => await _db.Expeditions.Where(e => e.OrderId == orderId).ToListAsync();
}
