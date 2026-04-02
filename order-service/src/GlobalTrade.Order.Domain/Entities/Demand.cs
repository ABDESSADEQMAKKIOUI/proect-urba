namespace GlobalTrade.Order.Domain.Entities;
public class Demand
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string ClientEmail { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public string ClientCompany { get; set; } = string.Empty;
    public string ClientCountry { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public Product? Product { get; set; }
    public decimal Quantity { get; set; }
    public string Destination { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public DemandStatus Status { get; set; } = DemandStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public decimal MerchandiseCost { get; set; }
    public decimal? Transport { get; set; }
    public decimal? TotalOffer { get; set; }
}
