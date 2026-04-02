namespace GlobalTrade.Order.Application.DTOs;
public class DemandDto
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string ClientEmail { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public string ClientCompany { get; set; } = string.Empty;
    public string ClientCountry { get; set; } = string.Empty;
    public ProductDto Product { get; set; } = new();
    public decimal Quantity { get; set; }
    public string Destination { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
    public decimal MerchandiseCost { get; set; }
    public decimal? Transport { get; set; }
    public decimal? TotalOffer { get; set; }
}
