namespace GlobalTrade.Transport.Domain.Models;
public class QuoteRequest
{
    public string OriginCountry { get; set; } = string.Empty;
    public string DestinationCountry { get; set; } = string.Empty;
    public decimal WeightKg { get; set; }
    public decimal VolumeM3 { get; set; }
}
