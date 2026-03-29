using Microsoft.EntityFrameworkCore;
using ClientEntity = GlobalTrade.Client.Domain.Entities.Client;
namespace GlobalTrade.Client.Infrastructure.Data;
public class ClientDbContext : DbContext
{
    public ClientDbContext(DbContextOptions<ClientDbContext> options) : base(options) { }
    public DbSet<ClientEntity> Clients => Set<ClientEntity>();
    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<ClientEntity>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Nom).IsRequired().HasMaxLength(200);
            e.Property(x => x.Email).IsRequired().HasMaxLength(200);
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Telephone).HasMaxLength(20);
            e.Property(x => x.Pays).HasMaxLength(100);
        });
    }
}
