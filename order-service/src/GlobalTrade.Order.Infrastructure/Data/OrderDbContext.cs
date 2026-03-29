using Microsoft.EntityFrameworkCore;
using OrderEntity = GlobalTrade.Order.Domain.Entities.Order;
using GlobalTrade.Order.Domain.Entities;
namespace GlobalTrade.Order.Infrastructure.Data;
public class OrderDbContext : DbContext
{
    public OrderDbContext(DbContextOptions<OrderDbContext> options) : base(options) { }
    public DbSet<OrderEntity> Orders => Set<OrderEntity>();
    public DbSet<OrderLine> OrderLines => Set<OrderLine>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<OrderEntity>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Reference).IsRequired().HasMaxLength(50);
            e.Property(x => x.ClientEmail).IsRequired().HasMaxLength(200);
            e.Property(x => x.Currency).HasMaxLength(10).HasDefaultValue("EUR");
            e.Property(x => x.TotalAmount).HasPrecision(18, 2);
            e.Property(x => x.MarginPercent).HasPrecision(5, 2).HasDefaultValue(0m);
            e.Property(x => x.TransportCost).HasPrecision(18, 2).HasDefaultValue(0m);
            e.Property(x => x.SellingPrice).HasPrecision(18, 2).HasDefaultValue(0m);
            e.HasMany(x => x.Lines).WithOne(l => l.Order).HasForeignKey(l => l.OrderId);
        });
        builder.Entity<OrderLine>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.ProductName).IsRequired().HasMaxLength(300);
            e.Property(x => x.UnitPrice).HasPrecision(18, 2);
            e.Property(x => x.WeightKg).HasPrecision(10, 3);
        });
    }
}
