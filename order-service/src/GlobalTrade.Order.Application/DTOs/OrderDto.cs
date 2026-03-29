namespace GlobalTrade.Order.Application.DTOs;
public class OrderDto
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public int ClientId { get; set; }
    public string ClientEmail { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "EUR";
    public DateTime OrderDate { get; set; }
    public decimal MarginPercent { get; set; }
    public decimal TransportCost { get; set; }
    public decimal SellingPrice { get; set; }
    public List<OrderLineDto> Lines { get; set; } = new();
}
