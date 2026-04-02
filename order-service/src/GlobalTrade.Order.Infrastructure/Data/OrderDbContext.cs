using Microsoft.EntityFrameworkCore;
using OrderEntity = GlobalTrade.Order.Domain.Entities.Order;
using GlobalTrade.Order.Domain.Entities;
namespace GlobalTrade.Order.Infrastructure.Data;
public class OrderDbContext : DbContext
{
    public OrderDbContext(DbContextOptions<OrderDbContext> options) : base(options) { }
    public DbSet<OrderEntity> Orders => Set<OrderEntity>();
    public DbSet<OrderLine> OrderLines => Set<OrderLine>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Demand> Demands => Set<Demand>();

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
        builder.Entity<Product>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(300);
            e.Property(x => x.Unit).HasMaxLength(50);
            e.Property(x => x.PricePerUnit).HasPrecision(18, 2);
            e.HasData(
                new Product { Id = 1, Name = "Argan Oil Premium",      Unit = "Litre",        PricePerUnit = 45.00m,  Stock = 2400  },
                new Product { Id = 2, Name = "Phosphate Rock Grade A", Unit = "Tonne",        PricePerUnit = 120.00m, Stock = 5000  },
                new Product { Id = 3, Name = "Sardine Conserves",      Unit = "Carton (24u)", PricePerUnit = 28.50m,  Stock = 8000  },
                new Product { Id = 4, Name = "Leather Goods (Tanned)", Unit = "kg",           PricePerUnit = 15.00m,  Stock = 3200  },
                new Product { Id = 5, Name = "Saffron (Taliouine)",    Unit = "gram",         PricePerUnit = 0.85m,   Stock = 50000 }
            );
        });
        builder.Entity<Demand>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Reference).IsRequired().HasMaxLength(50);
            e.Property(x => x.ClientEmail).IsRequired().HasMaxLength(200);
            e.Property(x => x.ClientName).HasMaxLength(200);
            e.Property(x => x.ClientCompany).HasMaxLength(300);
            e.Property(x => x.ClientCountry).HasMaxLength(100);
            e.Property(x => x.Destination).HasMaxLength(300);
            e.Property(x => x.Notes).HasMaxLength(1000);
            e.Property(x => x.Quantity).HasPrecision(18, 3);
            e.Property(x => x.MerchandiseCost).HasPrecision(18, 2);
            e.Property(x => x.Transport).HasPrecision(18, 2);
            e.Property(x => x.TotalOffer).HasPrecision(18, 2);
            e.HasOne(x => x.Product).WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}
