namespace GlobalTrade.Transport.Domain.Models;
public class QuoteResponse
{
    public string Carrier { get; set; } = string.Empty;
    public decimal PriceEur { get; set; }
    public int EstimatedDays { get; set; }
    public DateTime ValidUntil { get; set; }
}
