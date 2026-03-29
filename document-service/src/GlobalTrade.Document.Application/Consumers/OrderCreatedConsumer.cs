using GlobalTrade.Contracts.Events;
using GlobalTrade.Document.Application.Interfaces;
using MassTransit;
using Microsoft.Extensions.Logging;
namespace GlobalTrade.Document.Application.Consumers;
public class OrderCreatedConsumer : IConsumer<OrderCreatedEvent>
{
    private readonly IDocumentService _documentService;
    private readonly ILogger<OrderCreatedConsumer> _logger;
    public OrderCreatedConsumer(IDocumentService documentService, ILogger<OrderCreatedConsumer> logger)
    { _documentService = documentService; _logger = logger; }
    public async Task Consume(ConsumeContext<OrderCreatedEvent> context)
    {
        _logger.LogInformation("Generating invoice for order {OrderId}", context.Message.OrderId);
        await _documentService.GenerateInvoiceAsync(context.Message.OrderId);
    }
}
