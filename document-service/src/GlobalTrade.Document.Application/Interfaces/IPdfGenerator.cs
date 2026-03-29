using GlobalTrade.Document.Application.DTOs;

namespace GlobalTrade.Document.Application.Interfaces;

public interface IPdfGenerator
{
    Task<string> GenerateInvoiceAsync(int orderId, string outputPath);
    Task<string> GenerateCustomsAsync(int orderId, string outputPath);
    Task<string> GenerateProformaAsync(OrderData order, string outputPath);
    Task<string> GeneratePackingListAsync(OrderData order, string outputPath);
}
