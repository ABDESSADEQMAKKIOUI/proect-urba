namespace GlobalTrade.Document.Domain.Entities;
public class Expedition
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public string Transporteur { get; set; } = string.Empty;
    public decimal CoutTransport { get; set; }
    public StatutExpedition Statut { get; set; } = StatutExpedition.Pending;
    public DateTime? DateDepart { get; set; }
    public DateTime? DateArriveePrevue { get; set; }
}
