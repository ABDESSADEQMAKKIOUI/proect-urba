using Microsoft.EntityFrameworkCore;
using DocEntity = GlobalTrade.Document.Domain.Entities.Document;
using GlobalTrade.Document.Domain.Entities;
namespace GlobalTrade.Document.Infrastructure.Data;
public class DocumentDbContext : DbContext
{
    public DocumentDbContext(DbContextOptions<DocumentDbContext> options) : base(options) { }
    public DbSet<DocEntity> Documents => Set<DocEntity>();
    public DbSet<Expedition> Expeditions => Set<Expedition>();
    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<DocEntity>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.FilePath).HasMaxLength(500);
        });
        builder.Entity<Expedition>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Transporteur).IsRequired().HasMaxLength(200);
            e.Property(x => x.CoutTransport).HasPrecision(18, 2);
        });
    }
}
