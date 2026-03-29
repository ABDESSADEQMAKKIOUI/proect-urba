namespace GlobalTrade.Document.Domain.Entities;
public class Document
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public TypeDocument TypeDocument { get; set; }
    public string FilePath { get; set; } = string.Empty;
    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
}
