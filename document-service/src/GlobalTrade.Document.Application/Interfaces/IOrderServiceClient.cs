using GlobalTrade.Document.Application.DTOs;

namespace GlobalTrade.Document.Application.Interfaces;

public interface IOrderServiceClient
{
    Task<OrderData?> GetOrderAsync(int orderId);
}
