using OrderEntity = GlobalTrade.Order.Domain.Entities.Order;
namespace GlobalTrade.Order.Application.Interfaces;
public interface IOrderRepository
{
    Task<IEnumerable<OrderEntity>> GetAllAsync();
    Task<OrderEntity?> GetByIdAsync(int id);
    Task AddAsync(OrderEntity order);
    Task UpdateAsync(OrderEntity order);
    Task DeleteAsync(OrderEntity order);
    Task<int> GetNextSequenceAsync(int year);
}
