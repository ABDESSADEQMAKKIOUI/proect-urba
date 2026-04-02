using GlobalTrade.Order.Application.DTOs;
namespace GlobalTrade.Order.Application.Interfaces;
public interface IProductService
{
    Task<IEnumerable<ProductDto>> GetAllAsync();
    Task<ProductDto?> GetByIdAsync(int id);
}
