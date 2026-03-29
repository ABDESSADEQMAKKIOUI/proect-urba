using System.IO.Compression;
using GlobalTrade.Document.Application.DTOs;
using GlobalTrade.Document.Application.Interfaces;
using GlobalTrade.Document.Domain.Entities;
using GlobalTrade.Document.Domain.Exceptions;
using Microsoft.Extensions.Configuration;
using DocEntity = GlobalTrade.Document.Domain.Entities.Document;

namespace GlobalTrade.Document.Application.Services;

public class DocumentService : IDocumentService
{
    private readonly IDocumentRepository _repo;
    private readonly IPdfGenerator _pdfGen;
    private readonly IOrderServiceClient _orderClient;
    private readonly string _basePath;

    public DocumentService(IDocumentRepository repo, IPdfGenerator pdfGen,
        IOrderServiceClient orderClient, IConfiguration config)
    {
        _repo = repo;
        _pdfGen = pdfGen;
        _orderClient = orderClient;
        _basePath = config["Storage:BasePath"] ?? "/app/documents";
    }

    public async Task<DocumentDto> GenerateInvoiceAsync(int orderId)
    {
        var ts = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
        var filePath = Path.Combine(_basePath, $"{orderId}_Invoice_{ts}.pdf");
        Directory.CreateDirectory(_basePath);
        await _pdfGen.GenerateInvoiceAsync(orderId, filePath);
        var doc = new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.Invoice, FilePath = filePath, GeneratedAt = DateTime.UtcNow };
        await _repo.AddAsync(doc);
        return ToDto(doc);
    }

    public async Task<DocumentDto> GenerateCustomsAsync(int orderId)
    {
        var ts = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
        var filePath = Path.Combine(_basePath, $"{orderId}_Customs_{ts}.pdf");
        Directory.CreateDirectory(_basePath);
        await _pdfGen.GenerateCustomsAsync(orderId, filePath);
        var doc = new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.CustomsDeclaration, FilePath = filePath, GeneratedAt = DateTime.UtcNow };
        await _repo.AddAsync(doc);
        return ToDto(doc);
    }

    public async Task<DocumentDto> GenerateProformaAsync(int orderId)
    {
        var order = await _orderClient.GetOrderAsync(orderId)
            ?? throw new NotFoundException($"Order {orderId} not found");
        var ts = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
        var filePath = Path.Combine(_basePath, $"{orderId}_Proforma_{ts}.pdf");
        Directory.CreateDirectory(_basePath);
        await _pdfGen.GenerateProformaAsync(order, filePath);
        var doc = new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.ProformaInvoice, FilePath = filePath, GeneratedAt = DateTime.UtcNow };
        await _repo.AddAsync(doc);
        return ToDto(doc);
    }

    public async Task<DocumentDto> GeneratePackingListAsync(int orderId)
    {
        var order = await _orderClient.GetOrderAsync(orderId)
            ?? throw new NotFoundException($"Order {orderId} not found");
        var ts = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
        var filePath = Path.Combine(_basePath, $"{orderId}_PackingList_{ts}.pdf");
        Directory.CreateDirectory(_basePath);
        await _pdfGen.GeneratePackingListAsync(order, filePath);
        var doc = new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.PackingList, FilePath = filePath, GeneratedAt = DateTime.UtcNow };
        await _repo.AddAsync(doc);
        return ToDto(doc);
    }

    public async Task<byte[]> GenerateBundleAsync(int orderId)
    {
        var order = await _orderClient.GetOrderAsync(orderId)
            ?? throw new NotFoundException($"Order {orderId} not found");

        var ts = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
        Directory.CreateDirectory(_basePath);

        // Generate all 4 PDFs in parallel
        var invoicePath  = Path.Combine(_basePath, $"{orderId}_Invoice_{ts}.pdf");
        var customsPath  = Path.Combine(_basePath, $"{orderId}_Customs_{ts}.pdf");
        var proformaPath = Path.Combine(_basePath, $"{orderId}_Proforma_{ts}.pdf");
        var packingPath  = Path.Combine(_basePath, $"{orderId}_PackingList_{ts}.pdf");

        await Task.WhenAll(
            _pdfGen.GenerateInvoiceAsync(orderId, invoicePath),
            _pdfGen.GenerateCustomsAsync(orderId, customsPath),
            _pdfGen.GenerateProformaAsync(order, proformaPath),
            _pdfGen.GeneratePackingListAsync(order, packingPath)
        );

        // Persist all to DB
        var now = DateTime.UtcNow;
        await Task.WhenAll(
            _repo.AddAsync(new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.Invoice,           FilePath = invoicePath,  GeneratedAt = now }),
            _repo.AddAsync(new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.CustomsDeclaration, FilePath = customsPath,  GeneratedAt = now }),
            _repo.AddAsync(new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.ProformaInvoice,   FilePath = proformaPath, GeneratedAt = now }),
            _repo.AddAsync(new DocEntity { OrderId = orderId, TypeDocument = TypeDocument.PackingList,       FilePath = packingPath,  GeneratedAt = now })
        );

        // Pack into ZIP in memory
        using var ms = new MemoryStream();
        using (var zip = new ZipArchive(ms, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var (path, name) in new[]
            {
                (invoicePath,  $"Invoice_{order.Reference}.pdf"),
                (customsPath,  $"CustomsDeclaration_{order.Reference}.pdf"),
                (proformaPath, $"ProformaInvoice_{order.Reference}.pdf"),
                (packingPath,  $"PackingList_{order.Reference}.pdf"),
            })
            {
                var entry = zip.CreateEntry(name, CompressionLevel.Fastest);
                using var entryStream = entry.Open();
                using var fileStream  = File.OpenRead(path);
                await fileStream.CopyToAsync(entryStream);
            }
        }
        return ms.ToArray();
    }

    public async Task<IEnumerable<DocumentDto>> GetByOrderIdAsync(int orderId)
        => (await _repo.GetByOrderIdAsync(orderId)).Select(ToDto);

    public async Task<string> GetFilePathAsync(int id)
    {
        var doc = await _repo.GetByIdAsync(id);
        if (doc == null) throw new NotFoundException($"Document {id} not found");
        return doc.FilePath;
    }

    private static DocumentDto ToDto(DocEntity d) => new()
    {
        Id = d.Id, OrderId = d.OrderId,
        TypeDocument = d.TypeDocument.ToString(),
        FilePath = d.FilePath, GeneratedAt = d.GeneratedAt
    };
}
