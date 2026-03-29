using GlobalTrade.Transport.Domain.Models;
namespace GlobalTrade.Transport.Application.Interfaces;
public interface ITransportService
{
    Task<IEnumerable<QuoteResponse>> GetQuoteAsync(QuoteRequest request);
    Task<IEnumerable<string>> GetCarriersAsync();
}
