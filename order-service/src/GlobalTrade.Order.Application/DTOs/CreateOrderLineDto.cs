namespace GlobalTrade.Order.Application.DTOs;
public class CreateOrderLineDto
{
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal WeightKg { get; set; }
    public bool StockAvailable { get; set; } = true;
    public int? StockQuantity { get; set; }
}
