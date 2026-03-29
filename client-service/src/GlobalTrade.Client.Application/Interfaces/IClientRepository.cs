using ClientEntity = GlobalTrade.Client.Domain.Entities.Client;
namespace GlobalTrade.Client.Application.Interfaces;
public interface IClientRepository
{
    Task<IEnumerable<ClientEntity>> GetAllAsync();
    Task<ClientEntity?> GetByIdAsync(int id);
    Task<ClientEntity?> GetByEmailAsync(string email);
    Task AddAsync(ClientEntity client);
    Task UpdateAsync(ClientEntity client);
    Task DeleteAsync(ClientEntity client);
}
