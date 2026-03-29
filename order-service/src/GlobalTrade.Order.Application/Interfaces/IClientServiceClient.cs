namespace GlobalTrade.Order.Application.Interfaces;
public interface IClientServiceClient
{
    Task<bool> ClientExistsAsync(int clientId);
}
