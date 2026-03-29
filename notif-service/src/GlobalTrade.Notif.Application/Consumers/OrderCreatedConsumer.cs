using GlobalTrade.Contracts.Events;
using GlobalTrade.Notif.Application.Interfaces;
using GlobalTrade.Notif.Domain.Entities;
using MassTransit;
using Microsoft.Extensions.Logging;
namespace GlobalTrade.Notif.Application.Consumers;
public class OrderCreatedConsumer : IConsumer<OrderCreatedEvent>
{
    private readonly IEmailService _email;
    private readonly INotificationLogRepository _logRepo;
    private readonly ILogger<OrderCreatedConsumer> _logger;
    public OrderCreatedConsumer(IEmailService email, INotificationLogRepository logRepo, ILogger<OrderCreatedConsumer> logger)
    { _email = email; _logRepo = logRepo; _logger = logger; }

    public async Task Consume(ConsumeContext<OrderCreatedEvent> context)
    {
        var msg = context.Message;
        var subject = $"Commande {msg.Reference} confirmée - GlobalTrade";
        var body = $"Votre commande {msg.Reference} a été créée. Montant: {msg.TotalAmount} EUR";
        var log = new NotificationLog { RecipientEmail = msg.ClientEmail, Subject = subject, Body = body, SentAt = DateTime.UtcNow };
        try
        {
            await _email.SendAsync(msg.ClientEmail, subject, body);
            log.Success = true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email for order {OrderId}", msg.OrderId);
            log.Success = false;
            log.ErrorMessage = ex.Message;
        }
        await _logRepo.AddAsync(log);
    }
}
