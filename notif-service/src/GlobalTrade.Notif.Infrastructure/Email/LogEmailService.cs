using GlobalTrade.Notif.Application.Interfaces;
using Microsoft.Extensions.Logging;
namespace GlobalTrade.Notif.Infrastructure.Email;
public class LogEmailService : IEmailService
{
    private readonly ILogger<LogEmailService> _logger;
    public LogEmailService(ILogger<LogEmailService> logger) => _logger = logger;
    public Task SendAsync(string to, string subject, string body)
    {
        _logger.LogInformation("[EMAIL] To: {To} | Subject: {Subject} | Body: {Body}", to, subject, body);
        return Task.CompletedTask;
    }
}
