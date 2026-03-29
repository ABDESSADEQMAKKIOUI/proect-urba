using System;
namespace GlobalTrade.Contracts.Events;
public record OrderShippedEvent(int OrderId, string Reference, string ClientEmail, string TrackingNumber, string Carrier, DateTime ShipDate);
