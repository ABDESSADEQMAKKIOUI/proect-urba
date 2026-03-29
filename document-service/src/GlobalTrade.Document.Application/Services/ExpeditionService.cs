using GlobalTrade.Document.Application.DTOs;
using GlobalTrade.Document.Application.Interfaces;
using GlobalTrade.Document.Domain.Entities;
namespace GlobalTrade.Document.Application.Services;
public class ExpeditionService : IExpeditionService
{
    private readonly IExpeditionRepository _repo;
    public ExpeditionService(IExpeditionRepository repo) => _repo = repo;

    public async Task<ExpeditionDto> CreateAsync(CreateExpeditionDto dto)
    {
        var exp = new Expedition
        {
            OrderId = dto.OrderId, Transporteur = dto.Transporteur,
            CoutTransport = dto.CoutTransport, Statut = StatutExpedition.Pending,
            DateDepart = dto.DateDepart, DateArriveePrevue = dto.DateArriveePrevue
        };
        await _repo.AddAsync(exp);
        return ToDto(exp);
    }

    public async Task<IEnumerable<ExpeditionDto>> GetByOrderIdAsync(int orderId)
        => (await _repo.GetByOrderIdAsync(orderId)).Select(ToDto);

    private static ExpeditionDto ToDto(Expedition e) => new()
    {
        Id = e.Id, OrderId = e.OrderId, Transporteur = e.Transporteur,
        CoutTransport = e.CoutTransport, Statut = e.Statut.ToString(),
        DateDepart = e.DateDepart, DateArriveePrevue = e.DateArriveePrevue
    };
}
