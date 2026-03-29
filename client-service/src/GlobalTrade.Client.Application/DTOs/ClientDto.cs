namespace GlobalTrade.Client.Application.DTOs;
public class ClientDto
{
    public int Id { get; set; }
    public string Nom { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Telephone { get; set; }
    public string? Pays { get; set; }
    public DateTime CreatedAt { get; set; }
}
