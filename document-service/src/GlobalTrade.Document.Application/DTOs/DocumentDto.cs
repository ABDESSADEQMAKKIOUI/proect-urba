namespace GlobalTrade.Document.Application.DTOs;
public class DocumentDto
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public string TypeDocument { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public DateTime GeneratedAt { get; set; }
}
