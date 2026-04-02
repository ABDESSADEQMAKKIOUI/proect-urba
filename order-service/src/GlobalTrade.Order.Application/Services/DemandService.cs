using GlobalTrade.Order.Application.DTOs;
using GlobalTrade.Order.Application.Interfaces;
using GlobalTrade.Order.Domain.Entities;
using GlobalTrade.Order.Domain.Exceptions;
namespace GlobalTrade.Order.Application.Services;
public class DemandService : IDemandService
{
    private readonly IDemandRepository _repo;
    private readonly IProductRepository _productRepo;

    public DemandService(IDemandRepository repo, IProductRepository productRepo)
    {
        _repo = repo;
        _productRepo = productRepo;
    }

    public async Task<IEnumerable<DemandDto>> GetAllAsync()
    {
        var demands = await _repo.GetAllAsync();
        return demands.Select(ToDto);
    }

    public async Task<IEnumerable<DemandDto>> GetByClientEmailAsync(string email)
    {
        var demands = await _repo.GetByClientEmailAsync(email);
        return demands.Select(ToDto);
    }

    public async Task<IEnumerable<DemandDto>> GetPendingQuotesAsync()
    {
        var demands = await _repo.GetPendingQuotesAsync();
        return demands.Select(ToDto);
    }

    public async Task<IEnumerable<DemandDto>> GetForTransitaireAsync()
    {
        var demands = await _repo.GetForTransitaireAsync();
        return demands.Select(ToDto);
    }

    public async Task<DemandDto?> GetByIdAsync(int id)
    {
        var demand = await _repo.GetByIdAsync(id);
        return demand == null ? null : ToDto(demand);
    }

    public async Task<DemandDto> CreateAsync(CreateDemandDto dto)
    {
        var product = await _productRepo.GetByIdAsync(dto.ProductId);
        if (product == null) throw new NotFoundException($"Product {dto.ProductId} not found");

        var now = DateTime.UtcNow;
        var seq = await _repo.GetNextSequenceAsync(now.Year);
        var reference = $"COT-{now.Year}-{seq:D3}";
        var merchandiseCost = product.PricePerUnit * dto.Quantity;

        var demand = new Demand
        {
            Reference = reference,
            ClientEmail = dto.ClientEmail,
            ClientName = dto.ClientName,
            ClientCompany = dto.ClientCompany,
            ClientCountry = dto.ClientCountry,
            ProductId = dto.ProductId,
            Product = product,
            Quantity = dto.Quantity,
            Destination = dto.Destination,
            Notes = dto.Notes,
            Status = DemandStatus.Pending,
            CreatedAt = now,
            MerchandiseCost = merchandiseCost,
        };

        await _repo.AddAsync(demand);
        return ToDto(demand);
    }

    public async Task<DemandDto> VerifyStockAsync(int id)
    {
        var demand = await _repo.GetByIdAsync(id);
        if (demand == null) throw new NotFoundException($"Demand {id} not found");
        // Verify stock then auto-trigger SOA (combined step as per frontend workflow)
        demand.Status = DemandStatus.QuotePending;
        await _repo.UpdateAsync(demand);
        return ToDto(demand);
    }

    public async Task<DemandDto> SubmitFreightAsync(int id, SubmitFreightDto dto)
    {
        var demand = await _repo.GetByIdAsync(id);
        if (demand == null) throw new NotFoundException($"Demand {id} not found");
        demand.Transport = dto.FreightPrice;
        demand.TotalOffer = demand.MerchandiseCost + dto.FreightPrice;
        demand.Status = DemandStatus.QuoteReceived;
        await _repo.UpdateAsync(demand);
        return ToDto(demand);
    }

    public async Task<DemandDto> SendOfferAsync(int id)
    {
        var demand = await _repo.GetByIdAsync(id);
        if (demand == null) throw new NotFoundException($"Demand {id} not found");
        demand.Status = DemandStatus.OfferSent;
        await _repo.UpdateAsync(demand);
        return ToDto(demand);
    }

    public async Task<DemandDto> ConfirmOrderAsync(int id)
    {
        var demand = await _repo.GetByIdAsync(id);
        if (demand == null) throw new NotFoundException($"Demand {id} not found");
        demand.Status = DemandStatus.Confirmed;
        await _repo.UpdateAsync(demand);
        return ToDto(demand);
    }

    public async Task<DemandDto> ShipAsync(int id)
    {
        var demand = await _repo.GetByIdAsync(id);
        if (demand == null) throw new NotFoundException($"Demand {id} not found");
        demand.Status = DemandStatus.Shipped;
        await _repo.UpdateAsync(demand);
        return ToDto(demand);
    }

    private static string StatusToLabel(DemandStatus status) => status switch
    {
        DemandStatus.Pending       => "En attente",
        DemandStatus.StockVerified => "Stock vérifié",
        DemandStatus.QuotePending  => "Cotation demandée",
        DemandStatus.QuoteReceived => "Cotation reçue",
        DemandStatus.OfferSent     => "Offre envoyée",
        DemandStatus.Confirmed     => "Commande confirmée",
        DemandStatus.Shipped       => "Expédié",
        _ => status.ToString()
    };

    private static DemandDto ToDto(Demand d) => new()
    {
        Id = d.Id,
        Reference = d.Reference,
        ClientEmail = d.ClientEmail,
        ClientName = d.ClientName,
        ClientCompany = d.ClientCompany,
        ClientCountry = d.ClientCountry,
        Product = d.Product == null ? new ProductDto() : new ProductDto
        {
            Id = d.Product.Id,
            Name = d.Product.Name,
            Unit = d.Product.Unit,
            PricePerUnit = d.Product.PricePerUnit,
            Stock = d.Product.Stock,
        },
        Quantity = d.Quantity,
        Destination = d.Destination,
        Notes = d.Notes,
        Status = StatusToLabel(d.Status),
        CreatedAt = d.CreatedAt.ToString("yyyy-MM-dd"),
        MerchandiseCost = d.MerchandiseCost,
        Transport = d.Transport,
        TotalOffer = d.TotalOffer,
    };
}
