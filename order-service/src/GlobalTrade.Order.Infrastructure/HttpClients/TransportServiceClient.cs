using GlobalTrade.Order.Application.Interfaces;
using System.Text.Json;
namespace GlobalTrade.Order.Infrastructure.HttpClients;
public class TransportServiceClient : ITransportServiceClient
{
    private readonly HttpClient _http;
    public TransportServiceClient(HttpClient http) => _http = http;

    public async Task<decimal?> GetBestQuoteAsync(decimal weightKg)
    {
        try
        {
            var response = await _http.GetAsync($"/api/transport/quote?originCountry=MA&destinationCountry=FR&weightKg={weightKg}");
            if (!response.IsSuccessStatusCode) return null;
            var json = await response.Content.ReadAsStringAsync();
            var quotes = JsonSerializer.Deserialize<List<QuoteItem>>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            return quotes?.Min(q => q.PriceEur);
        }
        catch { return null; }
    }

    private class QuoteItem { public decimal PriceEur { get; set; } }
}
