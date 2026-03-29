using System;
namespace GlobalTrade.Contracts.Events;
public record OrderCreatedEvent(int OrderId, string Reference, string ClientEmail, decimal TotalAmount, DateTime CreatedAt);
