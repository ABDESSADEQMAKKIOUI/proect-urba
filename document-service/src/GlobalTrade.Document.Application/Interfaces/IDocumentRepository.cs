using DocEntity = GlobalTrade.Document.Domain.Entities.Document;
namespace GlobalTrade.Document.Application.Interfaces;
public interface IDocumentRepository
{
    Task<DocEntity> AddAsync(DocEntity document);
    Task<IEnumerable<DocEntity>> GetByOrderIdAsync(int orderId);
    Task<DocEntity?> GetByIdAsync(int id);
}
