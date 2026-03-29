using System.Net;
using System.Net.Http.Json;
using GlobalTrade.Auth.Application.DTOs;
using GlobalTrade.Auth.Domain.Entities;
using GlobalTrade.Auth.Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
namespace GlobalTrade.Auth.Tests.Integration;
public class AuthIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    public AuthIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                // Remove all EF Core + provider-specific service descriptors
                var descriptorsToRemove = services
                    .Where(d =>
                        d.ServiceType == typeof(DbContextOptions<AuthDbContext>) ||
                        d.ServiceType == typeof(DbContextOptions) ||
                        d.ServiceType == typeof(IDbContextOptionsConfiguration<AuthDbContext>))
                    .ToList();
                foreach (var d in descriptorsToRemove)
                    services.Remove(d);

                services.AddDbContext<AuthDbContext>(opts =>
                    opts.UseInMemoryDatabase("TestAuth"));
            });
        });
    }

    private async Task SeedTestUser()
    {
        using var scope = _factory.Services.CreateScope();
        var userMgr = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var roleMgr = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<int>>>();
        if (!await roleMgr.RoleExistsAsync("Admin"))
            await roleMgr.CreateAsync(new IdentityRole<int>("Admin"));
        if (await userMgr.FindByEmailAsync("test@test.com") == null)
        {
            var user = new ApplicationUser { UserName = "test@test.com", Email = "test@test.com" };
            await userMgr.CreateAsync(user, "Test@1234");
            await userMgr.AddToRoleAsync(user, "Admin");
        }
    }

    [Fact]
    public async Task Login_ValidCredentials_Returns200WithToken()
    {
        await SeedTestUser();
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginDto { Email = "test@test.com", Password = "Test@1234" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<AuthResponseDto>();
        Assert.NotNull(result?.Token);
    }

    [Fact]
    public async Task Login_WrongPassword_Returns401()
    {
        await SeedTestUser();
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginDto { Email = "test@test.com", Password = "WrongPass" });
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Register_WithoutAdminJwt_Returns401Or403()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/register", new RegisterDto { Email = "new@test.com", Password = "New@1234", Role = "Exporter" });
        Assert.True(response.StatusCode == HttpStatusCode.Unauthorized || response.StatusCode == HttpStatusCode.Forbidden);
    }
}
