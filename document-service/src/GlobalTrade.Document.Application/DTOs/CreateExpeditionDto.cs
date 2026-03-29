namespace GlobalTrade.Document.Application.DTOs;
public class CreateExpeditionDto
{
    public int OrderId { get; set; }
    public string Transporteur { get; set; } = string.Empty;
    public decimal CoutTransport { get; set; }
    public DateTime? DateDepart { get; set; }
    public DateTime? DateArriveePrevue { get; set; }
}
