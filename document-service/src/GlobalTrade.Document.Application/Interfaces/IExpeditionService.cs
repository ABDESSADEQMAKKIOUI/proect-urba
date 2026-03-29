using GlobalTrade.Document.Application.DTOs;
namespace GlobalTrade.Document.Application.Interfaces;
public interface IExpeditionService
{
    Task<ExpeditionDto> CreateAsync(CreateExpeditionDto dto);
    Task<IEnumerable<ExpeditionDto>> GetByOrderIdAsync(int orderId);
}
