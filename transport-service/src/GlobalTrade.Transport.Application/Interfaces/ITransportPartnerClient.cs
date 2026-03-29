using GlobalTrade.Transport.Domain.Models;
namespace GlobalTrade.Transport.Application.Interfaces;
public interface ITransportPartnerClient
{
    Task<IEnumerable<QuoteResponse>> GetQuotesAsync(QuoteRequest request);
}
