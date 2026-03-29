using GlobalTrade.Transport.Application.Interfaces;
using GlobalTrade.Transport.Domain.Models;
using Microsoft.Extensions.Caching.Memory;
namespace GlobalTrade.Transport.Application.Services;
public class TransportService : ITransportService
{
    private readonly ITransportPartnerClient _client;
    private readonly IMemoryCache _cache;
    private static readonly string[] Carriers = { "DHL", "FedEx", "Maersk" };

    public TransportService(ITransportPartnerClient client, IMemoryCache cache)
    {
        _client = client;
        _cache = cache;
    }

    public async Task<IEnumerable<QuoteResponse>> GetQuoteAsync(QuoteRequest request)
    {
        var key = $"{request.OriginCountry}-{request.DestinationCountry}-{request.WeightKg}";
        if (_cache.TryGetValue(key, out IEnumerable<QuoteResponse>? cached) && cached != null)
            return cached;
        var quotes = await _client.GetQuotesAsync(request);
        _cache.Set(key, quotes, TimeSpan.FromMinutes(30));
        return quotes;
    }

    public Task<IEnumerable<string>> GetCarriersAsync() =>
        Task.FromResult<IEnumerable<string>>(Carriers);
}
