namespace GlobalTrade.Client.Application.DTOs;
public class CreateClientDto
{
    public string Nom { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Telephone { get; set; }
    public string Pays { get; set; } = string.Empty;
}
