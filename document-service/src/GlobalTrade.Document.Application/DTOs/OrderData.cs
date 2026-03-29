namespace GlobalTrade.Document.Application.DTOs;

public class OrderData
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string ClientEmail { get; set; } = string.Empty;
    public string Currency { get; set; } = "EUR";
    public decimal TotalAmount { get; set; }
    public decimal TransportCost { get; set; }
    public decimal MarginPercent { get; set; }
    public decimal SellingPrice { get; set; }
    public DateTime OrderDate { get; set; }
    public List<OrderLineData> Lines { get; set; } = new();
}

public class OrderLineData
{
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal WeightKg { get; set; }
    public bool StockAvailable { get; set; }
}
