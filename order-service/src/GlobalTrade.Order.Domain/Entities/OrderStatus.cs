namespace GlobalTrade.Order.Domain.Entities;
public enum OrderStatus
{
    Draft,
    Validated,
    InProgress,
    Shipped,
    Cancelled
}
