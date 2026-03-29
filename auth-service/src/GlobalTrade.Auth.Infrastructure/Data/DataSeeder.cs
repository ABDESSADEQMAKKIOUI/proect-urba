using GlobalTrade.Auth.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
namespace GlobalTrade.Auth.Infrastructure.Data;
public static class DataSeeder
{
    public static async Task SeedAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole<int>> roleManager,
        IConfiguration config,
        ILogger logger)
    {
        // Seed roles
        string[] roles = { "Admin", "Exporter", "Client" };
        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole<int>(role));
                logger.LogInformation("Created role: {Role}", role);
            }
        }

        // Read initial admin from env/config with fallback defaults
        var adminEmail    = config["Seed:AdminEmail"]    ?? "admin@globaltrade.ma";
        var adminPassword = config["Seed:AdminPassword"] ?? "Admin@1234";

        var existing = await userManager.FindByEmailAsync(adminEmail);
        if (existing == null)
        {
            var admin = new ApplicationUser { UserName = adminEmail, Email = adminEmail };
            var result = await userManager.CreateAsync(admin, adminPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(admin, "Admin");
                logger.LogInformation("Initial admin created: {Email}", adminEmail);
            }
            else
            {
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                logger.LogError("Failed to create initial admin: {Errors}", errors);
            }
        }
        else
        {
            logger.LogInformation("Admin already exists: {Email}", adminEmail);
        }
    }
}
