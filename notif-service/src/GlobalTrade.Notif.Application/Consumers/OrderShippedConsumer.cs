using GlobalTrade.Contracts.Events;
using GlobalTrade.Notif.Application.Interfaces;
using GlobalTrade.Notif.Domain.Entities;
using MassTransit;
using Microsoft.Extensions.Logging;
namespace GlobalTrade.Notif.Application.Consumers;
public class OrderShippedConsumer : IConsumer<OrderShippedEvent>
{
    private readonly IEmailService _email;
    private readonly INotificationLogRepository _logRepo;
    private readonly ILogger<OrderShippedConsumer> _logger;
    public OrderShippedConsumer(IEmailService email, INotificationLogRepository logRepo, ILogger<OrderShippedConsumer> logger)
    { _email = email; _logRepo = logRepo; _logger = logger; }

    public async Task Consume(ConsumeContext<OrderShippedEvent> context)
    {
        var msg = context.Message;
        var subject = $"Votre commande {msg.Reference} est expédiée";
        var body = $"Commande {msg.Reference} expédiée via {msg.Carrier}. Tracking: {msg.TrackingNumber}";
        var log = new NotificationLog { RecipientEmail = msg.ClientEmail, Subject = subject, Body = body, SentAt = DateTime.UtcNow };
        try
        {
            await _email.SendAsync(msg.ClientEmail, subject, body);
            log.Success = true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send shipped email for order {OrderId}", msg.OrderId);
            log.Success = false;
            log.ErrorMessage = ex.Message;
        }
        await _logRepo.AddAsync(log);
    }
}
