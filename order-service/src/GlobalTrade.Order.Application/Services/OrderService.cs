using GlobalTrade.Contracts.Events;
using GlobalTrade.Order.Application.DTOs;
using GlobalTrade.Order.Application.Interfaces;
using GlobalTrade.Order.Domain.Entities;
using GlobalTrade.Order.Domain.Exceptions;
using MassTransit;
namespace GlobalTrade.Order.Application.Services;
public class OrderService : IOrderService
{
    private readonly IOrderRepository _repo;
    private readonly IPublishEndpoint _publisher;
    private readonly IClientServiceClient _clientClient;
    private readonly ITransportServiceClient _transportClient;

    public OrderService(IOrderRepository repo, IPublishEndpoint publisher,
        IClientServiceClient clientClient, ITransportServiceClient transportClient)
    {
        _repo = repo;
        _publisher = publisher;
        _clientClient = clientClient;
        _transportClient = transportClient;
    }

    public async Task<IEnumerable<OrderDto>> GetAllAsync()
    {
        var orders = await _repo.GetAllAsync();
        return orders.Select(ToDto);
    }

    public async Task<OrderDto?> GetByIdAsync(int id)
    {
        var order = await _repo.GetByIdAsync(id);
        if (order == null) throw new NotFoundException($"Order {id} not found");
        return ToDto(order);
    }

    public async Task<OrderDto> CreateAsync(CreateOrderDto dto)
    {
        var exists = await _clientClient.ClientExistsAsync(dto.ClientId);
        if (!exists) throw new NotFoundException($"Client {dto.ClientId} not found");

        var now = DateTime.UtcNow;
        var seq = await _repo.GetNextSequenceAsync(now.Year);
        var reference = $"ORD-{now.Year}-{seq:D4}";

        var lines = dto.Lines.Select(l => new OrderLine
        {
            ProductName = l.ProductName,
            Quantity = l.Quantity,
            UnitPrice = l.UnitPrice,
            WeightKg = l.WeightKg,
            StockAvailable = l.StockAvailable,
            StockQuantity = l.StockQuantity,
            StockVerifiedAt = l.StockQuantity.HasValue ? now : null
        }).ToList();

        var total = lines.Sum(l => l.Quantity * l.UnitPrice);
        var totalWeight = lines.Sum(l => l.WeightKg * l.Quantity);
        var transportCost = await _transportClient.GetBestQuoteAsync(totalWeight) ?? 0m;
        var sellingPrice = total * (1 + dto.MarginPercent / 100m) + transportCost;

        var order = new Order.Domain.Entities.Order
        {
            Reference = reference,
            ClientId = dto.ClientId,
            ClientEmail = dto.ClientEmail,
            Status = OrderStatus.Draft,
            TotalAmount = total,
            Currency = dto.Currency,
            OrderDate = now,
            MarginPercent = dto.MarginPercent,
            TransportCost = transportCost,
            SellingPrice = sellingPrice,
            Lines = lines
        };

        await _repo.AddAsync(order);

        await _publisher.Publish(new OrderCreatedEvent(order.Id, order.Reference, order.ClientEmail, order.TotalAmount, order.OrderDate));

        return ToDto(order);
    }

    public async Task<OrderDto> UpdateStatusAsync(int id, UpdateOrderStatusDto dto)
    {
        var order = await _repo.GetByIdAsync(id);
        if (order == null) throw new NotFoundException($"Order {id} not found");
        if (Enum.TryParse<OrderStatus>(dto.Status, true, out var status))
            order.Status = status;
        await _repo.UpdateAsync(order);

        if (order.Status == OrderStatus.Shipped)
        {
            await _publisher.Publish(new OrderShippedEvent(
                order.Id, order.Reference, order.ClientEmail,
                dto.TrackingNumber ?? "N/A",
                dto.Carrier ?? "N/A",
                DateTime.UtcNow));
        }

        return ToDto(order);
    }

    public async Task DeleteAsync(int id)
    {
        var order = await _repo.GetByIdAsync(id);
        if (order == null) throw new NotFoundException($"Order {id} not found");
        await _repo.DeleteAsync(order);
    }

    private static OrderDto ToDto(Order.Domain.Entities.Order o) => new()
    {
        Id = o.Id, Reference = o.Reference, ClientId = o.ClientId, ClientEmail = o.ClientEmail,
        Status = o.Status.ToString(), TotalAmount = o.TotalAmount, Currency = o.Currency,
        OrderDate = o.OrderDate,
        MarginPercent = o.MarginPercent, TransportCost = o.TransportCost, SellingPrice = o.SellingPrice,
        Lines = o.Lines.Select(l => new OrderLineDto
        {
            Id = l.Id, ProductName = l.ProductName, Quantity = l.Quantity,
            UnitPrice = l.UnitPrice, WeightKg = l.WeightKg,
            StockAvailable = l.StockAvailable, StockQuantity = l.StockQuantity, StockVerifiedAt = l.StockVerifiedAt
        }).ToList()
    };
}
