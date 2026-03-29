namespace GlobalTrade.Order.Application.Interfaces;
public interface ITransportServiceClient
{
    Task<decimal?> GetBestQuoteAsync(decimal weightKg);
}
