using GlobalTrade.Document.Application.DTOs;

namespace GlobalTrade.Document.Application.Interfaces;

public interface IDocumentService
{
    Task<DocumentDto> GenerateInvoiceAsync(int orderId);
    Task<DocumentDto> GenerateCustomsAsync(int orderId);
    Task<DocumentDto> GenerateProformaAsync(int orderId);
    Task<DocumentDto> GeneratePackingListAsync(int orderId);
    Task<byte[]> GenerateBundleAsync(int orderId);
    Task<IEnumerable<DocumentDto>> GetByOrderIdAsync(int orderId);
    Task<string> GetFilePathAsync(int id);
}
