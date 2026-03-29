using GlobalTrade.Notif.Domain.Entities;
namespace GlobalTrade.Notif.Application.Interfaces;
public interface INotificationLogRepository
{
    Task AddAsync(NotificationLog log);
}
