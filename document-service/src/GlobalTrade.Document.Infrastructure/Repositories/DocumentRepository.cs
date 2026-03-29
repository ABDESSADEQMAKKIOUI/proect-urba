using GlobalTrade.Document.Application.Interfaces;
using GlobalTrade.Document.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using DocEntity = GlobalTrade.Document.Domain.Entities.Document;
namespace GlobalTrade.Document.Infrastructure.Repositories;
public class DocumentRepository : IDocumentRepository
{
    private readonly DocumentDbContext _db;
    public DocumentRepository(DocumentDbContext db) => _db = db;
    public async Task<DocEntity> AddAsync(DocEntity doc) { _db.Documents.Add(doc); await _db.SaveChangesAsync(); return doc; }
    public async Task<IEnumerable<DocEntity>> GetByOrderIdAsync(int orderId) => await _db.Documents.Where(d => d.OrderId == orderId).ToListAsync();
    public async Task<DocEntity?> GetByIdAsync(int id) => await _db.Documents.FindAsync(id);
}
