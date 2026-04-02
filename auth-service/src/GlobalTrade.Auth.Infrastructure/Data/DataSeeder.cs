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
        string[] roles = { "Admin", "Exporter", "Client", "Transitaire" };
        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole<int>(role));
                logger.LogInformation("Created role: {Role}", role);
            }
        }

        // Admin
        var adminEmail    = config["Seed:AdminEmail"]    ?? "admin@globaltrade.ma";
        var adminPassword = config["Seed:AdminPassword"] ?? "Admin@1234";
        await CreateUserIfNotExists(userManager, logger, adminEmail, adminPassword, "Admin", "Admin GlobalTrade", "GlobalTrade");

        // Demo users (passwords meet ASP.NET Identity requirements)
        await CreateUserIfNotExists(userManager, logger, "karim@globalexport.ma", "Export@123", "Exporter",   "Karim Bennani", "GlobalExport Maroc");
        await CreateUserIfNotExists(userManager, logger, "hans@meridian.de",       "Client@123", "Client",     "Hans Müller",   "Meridian Trade GmbH");
        await CreateUserIfNotExists(userManager, logger, "sophie@transitlog.fr",   "Transit@123","Transitaire","Sophie Dupont", "TransitLog Europe");
    }

    private static async Task CreateUserIfNotExists(
        UserManager<ApplicationUser> userManager, ILogger logger,
        string email, string password, string role, string name, string company)
    {
        var existing = await userManager.FindByEmailAsync(email);
        if (existing != null)
        {
            logger.LogInformation("User already exists: {Email}", email);
            return;
        }
        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            Name = name,
            Company = company,
        };
        var result = await userManager.CreateAsync(user, password);
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(user, role);
            logger.LogInformation("Created user: {Email} ({Role})", email, role);
        }
        else
        {
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            logger.LogError("Failed to create user {Email}: {Errors}", email, errors);
        }
    }
}
