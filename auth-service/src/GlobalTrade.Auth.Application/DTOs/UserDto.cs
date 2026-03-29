namespace GlobalTrade.Auth.Application.DTOs;
public class UserDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public List<string> Roles { get; set; } = new();
}
