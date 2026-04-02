namespace GlobalTrade.Order.Application.DTOs;
public class CreateDemandDto
{
    public int ProductId { get; set; }
    public decimal Quantity { get; set; }
    public string Destination { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public string ClientEmail { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public string ClientCompany { get; set; } = string.Empty;
    public string ClientCountry { get; set; } = string.Empty;
}
