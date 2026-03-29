using GlobalTrade.Document.Domain.Entities;
namespace GlobalTrade.Document.Application.Interfaces;
public interface IExpeditionRepository
{
    Task<Expedition> AddAsync(Expedition expedition);
    Task<IEnumerable<Expedition>> GetByOrderIdAsync(int orderId);
}
