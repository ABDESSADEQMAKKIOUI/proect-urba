using GlobalTrade.Auth.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
namespace GlobalTrade.Auth.Infrastructure.Data;
public class AuthDbContext : IdentityDbContext<ApplicationUser, IdentityRole<int>, int>
{
    public AuthDbContext(DbContextOptions<AuthDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.Entity<ApplicationUser>().ToTable("USERS");
        builder.Entity<IdentityRole<int>>().ToTable("ROLES");
        builder.Entity<IdentityUserRole<int>>().ToTable("USER_ROLES");
        builder.Entity<IdentityUserClaim<int>>().ToTable("USER_CLAIMS");
        builder.Entity<IdentityUserLogin<int>>().ToTable("USER_LOGINS");
        builder.Entity<IdentityRoleClaim<int>>().ToTable("ROLE_CLAIMS");
        builder.Entity<IdentityUserToken<int>>().ToTable("USER_TOKENS");
    }
}
