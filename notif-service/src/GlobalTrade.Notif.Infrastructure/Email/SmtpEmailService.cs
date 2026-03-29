using System.Net;
using System.Net.Mail;
using GlobalTrade.Notif.Application.Interfaces;
using Microsoft.Extensions.Configuration;
namespace GlobalTrade.Notif.Infrastructure.Email;
public class SmtpEmailService : IEmailService
{
    private readonly IConfiguration _config;
    public SmtpEmailService(IConfiguration config) => _config = config;
    public async Task SendAsync(string to, string subject, string body)
    {
        using var client = new SmtpClient(_config["Email:SmtpHost"], int.Parse(_config["Email:SmtpPort"] ?? "587"));
        client.Credentials = new NetworkCredential(_config["Email:Username"], _config["Email:Password"]);
        var message = new MailMessage(_config["Email:From"]!, to, subject, body);
        await client.SendMailAsync(message);
    }
}
