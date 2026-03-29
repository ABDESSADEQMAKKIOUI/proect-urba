using GlobalTrade.Notif.Domain.Entities;
using Microsoft.EntityFrameworkCore;
namespace GlobalTrade.Notif.Infrastructure.Data;
public class NotifDbContext : DbContext
{
    public NotifDbContext(DbContextOptions<NotifDbContext> options) : base(options) { }
    public DbSet<NotificationLog> NotificationLogs => Set<NotificationLog>();
    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<NotificationLog>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.RecipientEmail).HasMaxLength(300);
            e.Property(x => x.Subject).HasMaxLength(500);
            e.Property(x => x.Body).HasMaxLength(2000);
        });
    }
}
