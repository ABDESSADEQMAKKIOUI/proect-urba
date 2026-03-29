namespace GlobalTrade.Order.Domain.Entities;
public class Order
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public int ClientId { get; set; }
    public string ClientEmail { get; set; } = string.Empty;
    public OrderStatus Status { get; set; } = OrderStatus.Draft;
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "EUR";
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    public decimal MarginPercent { get; set; } = 0;
    public decimal TransportCost { get; set; } = 0;
    public decimal SellingPrice { get; set; } = 0;
    public List<OrderLine> Lines { get; set; } = new();
}
