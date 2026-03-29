namespace GlobalTrade.Order.Application.DTOs;
public class OrderLineDto
{
    public int Id { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal WeightKg { get; set; }
    public bool StockAvailable { get; set; }
    public int? StockQuantity { get; set; }
    public DateTime? StockVerifiedAt { get; set; }
}
