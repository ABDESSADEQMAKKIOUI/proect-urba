namespace GlobalTrade.Order.Application.DTOs;
public class CreateOrderDto
{
    public int ClientId { get; set; }
    public string ClientEmail { get; set; } = string.Empty;
    public string Currency { get; set; } = "EUR";
    public decimal MarginPercent { get; set; } = 0;
    public List<CreateOrderLineDto> Lines { get; set; } = new();
}
