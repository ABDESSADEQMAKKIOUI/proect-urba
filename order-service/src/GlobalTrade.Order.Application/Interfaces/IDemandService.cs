using GlobalTrade.Order.Application.DTOs;
namespace GlobalTrade.Order.Application.Interfaces;
public interface IDemandService
{
    Task<IEnumerable<DemandDto>> GetAllAsync();
    Task<IEnumerable<DemandDto>> GetByClientEmailAsync(string email);
    Task<IEnumerable<DemandDto>> GetPendingQuotesAsync();
    Task<IEnumerable<DemandDto>> GetForTransitaireAsync();
    Task<DemandDto?> GetByIdAsync(int id);
    Task<DemandDto> CreateAsync(CreateDemandDto dto);
    Task<DemandDto> VerifyStockAsync(int id);
    Task<DemandDto> SubmitFreightAsync(int id, SubmitFreightDto dto);
    Task<DemandDto> SendOfferAsync(int id);
    Task<DemandDto> ConfirmOrderAsync(int id);
    Task<DemandDto> ShipAsync(int id);
}
