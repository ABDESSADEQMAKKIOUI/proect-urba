namespace GlobalTrade.Document.Application.DTOs;
public class ExpeditionDto
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public string Transporteur { get; set; } = string.Empty;
    public decimal CoutTransport { get; set; }
    public string Statut { get; set; } = string.Empty;
    public DateTime? DateDepart { get; set; }
    public DateTime? DateArriveePrevue { get; set; }
}
