using System;
namespace GlobalTrade.Client.Domain.Entities;
public class Client
{
    public int Id { get; set; }
    public string Nom { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Telephone { get; set; }
    public string? Pays { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
