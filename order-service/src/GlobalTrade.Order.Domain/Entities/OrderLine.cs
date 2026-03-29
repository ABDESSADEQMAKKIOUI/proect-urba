namespace GlobalTrade.Order.Domain.Entities;
public class OrderLine
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal WeightKg { get; set; }
    public bool StockAvailable { get; set; } = true;
    public int? StockQuantity { get; set; }
    public DateTime? StockVerifiedAt { get; set; }
}
