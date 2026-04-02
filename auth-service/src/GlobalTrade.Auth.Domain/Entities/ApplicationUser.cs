using Microsoft.AspNetCore.Identity;
namespace GlobalTrade.Auth.Domain.Entities;
public class ApplicationUser : IdentityUser<int>
{
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string Name { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
}
