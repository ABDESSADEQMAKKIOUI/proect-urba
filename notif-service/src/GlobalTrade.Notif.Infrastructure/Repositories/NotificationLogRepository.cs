using GlobalTrade.Notif.Application.Interfaces;
using GlobalTrade.Notif.Domain.Entities;
using GlobalTrade.Notif.Infrastructure.Data;
namespace GlobalTrade.Notif.Infrastructure.Repositories;
public class NotificationLogRepository : INotificationLogRepository
{
    private readonly NotifDbContext _db;
    public NotificationLogRepository(NotifDbContext db) => _db = db;
    public async Task AddAsync(NotificationLog log) { _db.NotificationLogs.Add(log); await _db.SaveChangesAsync(); }
}
