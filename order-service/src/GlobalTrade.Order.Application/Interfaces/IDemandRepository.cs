using GlobalTrade.Order.Domain.Entities;
namespace GlobalTrade.Order.Application.Interfaces;
public interface IDemandRepository
{
    Task<IEnumerable<Demand>> GetAllAsync();
    Task<IEnumerable<Demand>> GetByClientEmailAsync(string email);
    Task<IEnumerable<Demand>> GetPendingQuotesAsync();
    Task<IEnumerable<Demand>> GetForTransitaireAsync();
    Task<Demand?> GetByIdAsync(int id);
    Task AddAsync(Demand demand);
    Task UpdateAsync(Demand demand);
    Task<int> GetNextSequenceAsync(int year);
}
