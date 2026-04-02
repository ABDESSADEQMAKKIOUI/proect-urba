using GlobalTrade.Order.Application.DTOs;
using GlobalTrade.Order.Application.Interfaces;
using GlobalTrade.Order.Domain.Entities;
namespace GlobalTrade.Order.Application.Services;
public class ProductService : IProductService
{
    private readonly IProductRepository _repo;
    public ProductService(IProductRepository repo) => _repo = repo;

    public async Task<IEnumerable<ProductDto>> GetAllAsync()
    {
        var products = await _repo.GetAllAsync();
        return products.Select(ToDto);
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var p = await _repo.GetByIdAsync(id);
        return p == null ? null : ToDto(p);
    }

    private static ProductDto ToDto(Product p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Unit = p.Unit,
        PricePerUnit = p.PricePerUnit,
        Stock = p.Stock
    };
}
