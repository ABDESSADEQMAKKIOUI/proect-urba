using System;
namespace GlobalTrade.Contracts.Events;
public record OrderCancelledEvent(int OrderId, string Reference, string Reason, DateTime CancelledAt);
