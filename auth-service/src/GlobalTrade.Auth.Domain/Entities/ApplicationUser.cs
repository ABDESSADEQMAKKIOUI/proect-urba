using Microsoft.AspNetCore.Identity;
namespace GlobalTrade.Auth.Domain.Entities;
public class ApplicationUser : IdentityUser<int>
{
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
