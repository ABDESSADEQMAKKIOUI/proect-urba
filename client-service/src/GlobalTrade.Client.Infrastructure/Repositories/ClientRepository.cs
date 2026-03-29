using GlobalTrade.Client.Application.Interfaces;
using GlobalTrade.Client.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using ClientEntity = GlobalTrade.Client.Domain.Entities.Client;
namespace GlobalTrade.Client.Infrastructure.Repositories;
public class ClientRepository : IClientRepository
{
    private readonly ClientDbContext _db;
    public ClientRepository(ClientDbContext db) => _db = db;
    public async Task<IEnumerable<ClientEntity>> GetAllAsync() => await _db.Clients.ToListAsync();
    public async Task<ClientEntity?> GetByIdAsync(int id) => await _db.Clients.FindAsync(id);
    public async Task<ClientEntity?> GetByEmailAsync(string email) => await _db.Clients.FirstOrDefaultAsync(c => c.Email == email);
    public async Task AddAsync(ClientEntity client) { _db.Clients.Add(client); await _db.SaveChangesAsync(); }
    public async Task UpdateAsync(ClientEntity client) { _db.Clients.Update(client); await _db.SaveChangesAsync(); }
    public async Task DeleteAsync(ClientEntity client) { _db.Clients.Remove(client); await _db.SaveChangesAsync(); }
}
