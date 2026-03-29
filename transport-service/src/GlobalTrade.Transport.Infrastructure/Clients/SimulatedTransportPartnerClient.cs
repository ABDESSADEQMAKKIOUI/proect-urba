using GlobalTrade.Transport.Application.Interfaces;
using GlobalTrade.Transport.Domain.Models;
namespace GlobalTrade.Transport.Infrastructure.Clients;
public class SimulatedTransportPartnerClient : ITransportPartnerClient
{
    private static readonly Dictionary<string, decimal> DistanceMultipliers = new()
    {
        ["MA-FR"] = 1.8m, ["MA-ES"] = 1.4m, ["MA-DE"] = 2.1m, ["MA-IT"] = 1.9m
    };
    private static readonly (string Name, decimal BaseRate, int ExtraDays)[] CarrierDefs =
    {
        ("DHL", 0.85m, 0), ("FedEx", 0.92m, 0), ("Maersk", 0.45m, 3)
    };

    public async Task<IEnumerable<QuoteResponse>> GetQuotesAsync(QuoteRequest request)
    {
        await Task.Delay(50);
        var routeKey = $"{request.OriginCountry}-{request.DestinationCountry}";
        var multiplier = DistanceMultipliers.TryGetValue(routeKey, out var m) ? m : 2.5m;
        var rng = new Random();
        var quotes = CarrierDefs.Select(c =>
        {
            var jitter = (decimal)(0.9 + rng.NextDouble() * 0.2);
            var price = Math.Round(request.WeightKg * c.BaseRate * multiplier * jitter, 2);
            var days = (int)Math.Round(7 * (double)multiplier) + c.ExtraDays;
            return new QuoteResponse
            {
                Carrier = c.Name,
                PriceEur = price,
                EstimatedDays = days,
                ValidUntil = DateTime.UtcNow.AddMinutes(30)
            };
        }).ToList();
        return quotes;
    }
}
