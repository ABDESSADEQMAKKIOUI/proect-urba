using GlobalTrade.Document.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GlobalTrade.Document.Api.Controllers;

[ApiController]
[Route("api/documents")]
public class DocumentsController : ControllerBase
{
    private readonly IDocumentService _service;
    public DocumentsController(IDocumentService service) => _service = service;

    [HttpPost("invoice/{orderId}")]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> GenerateInvoice(int orderId)
        => StatusCode(201, await _service.GenerateInvoiceAsync(orderId));

    [HttpPost("customs/{orderId}")]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> GenerateCustoms(int orderId)
        => StatusCode(201, await _service.GenerateCustomsAsync(orderId));

    [HttpPost("proforma/{orderId}")]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> GenerateProforma(int orderId)
        => StatusCode(201, await _service.GenerateProformaAsync(orderId));

    [HttpPost("packinglist/{orderId}")]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> GeneratePackingList(int orderId)
        => StatusCode(201, await _service.GeneratePackingListAsync(orderId));

    [HttpPost("bundle/{orderId}")]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> GenerateBundle(int orderId)
    {
        var zipBytes = await _service.GenerateBundleAsync(orderId);
        return File(zipBytes, "application/zip", $"liasse_{orderId}.zip");
    }

    [HttpGet("order/{orderId}")]
    [Authorize]
    public async Task<IActionResult> GetByOrder(int orderId)
        => Ok(await _service.GetByOrderIdAsync(orderId));

    [HttpGet("{id}/download")]
    [Authorize]
    public async Task<IActionResult> Download(int id)
    {
        var path = await _service.GetFilePathAsync(id);
        if (!System.IO.File.Exists(path)) return NotFound();
        return PhysicalFile(path, "application/pdf", Path.GetFileName(path));
    }
}
