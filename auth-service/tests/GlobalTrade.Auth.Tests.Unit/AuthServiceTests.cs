using GlobalTrade.Auth.Application.DTOs;
using GlobalTrade.Auth.Application.Services;
using GlobalTrade.Auth.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Moq;
using Xunit;
namespace GlobalTrade.Auth.Tests.Unit;
public class AuthServiceTests
{
    private readonly Mock<UserManager<ApplicationUser>> _userManagerMock;
    private readonly IConfiguration _config;

    public AuthServiceTests()
    {
        var store = new Mock<IUserStore<ApplicationUser>>();
        _userManagerMock = new Mock<UserManager<ApplicationUser>>(store.Object, null!, null!, null!, null!, null!, null!, null!, null!);
        _config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Secret"] = "GlobalTradeConnectSuperSecretKey2024!",
                ["Jwt:Issuer"] = "globaltrade",
                ["Jwt:Audience"] = "globaltrade-clients",
                ["Jwt:ExpiryHours"] = "8"
            })
            .Build();
    }

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsToken()
    {
        var user = new ApplicationUser { Id = 1, Email = "test@test.com", UserName = "test@test.com" };
        _userManagerMock.Setup(m => m.FindByEmailAsync("test@test.com")).ReturnsAsync(user);
        _userManagerMock.Setup(m => m.CheckPasswordAsync(user, "Pass@123")).ReturnsAsync(true);
        _userManagerMock.Setup(m => m.GetRolesAsync(user)).ReturnsAsync(new List<string> { "Exporter" });

        var service = new AuthService(_userManagerMock.Object, _config);
        var result = await service.LoginAsync(new LoginDto { Email = "test@test.com", Password = "Pass@123" });

        Assert.NotNull(result);
        Assert.NotNull(result!.Token);
        Assert.False(string.IsNullOrEmpty(result.Token));
    }

    [Fact]
    public async Task LoginAsync_WrongPassword_ReturnsNull()
    {
        var user = new ApplicationUser { Id = 1, Email = "test@test.com", UserName = "test@test.com" };
        _userManagerMock.Setup(m => m.FindByEmailAsync("test@test.com")).ReturnsAsync(user);
        _userManagerMock.Setup(m => m.CheckPasswordAsync(user, "WrongPass")).ReturnsAsync(false);

        var service = new AuthService(_userManagerMock.Object, _config);
        var result = await service.LoginAsync(new LoginDto { Email = "test@test.com", Password = "WrongPass" });

        Assert.Null(result);
    }

    [Fact]
    public async Task RegisterAsync_ValidDto_CreatesUserWithRole()
    {
        var dto = new RegisterDto { Email = "new@test.com", Password = "Pass@1234", Role = "Exporter" };
        _userManagerMock.Setup(m => m.FindByEmailAsync(dto.Email)).ReturnsAsync((ApplicationUser?)null);
        _userManagerMock.Setup(m => m.CreateAsync(It.IsAny<ApplicationUser>(), dto.Password))
            .ReturnsAsync(IdentityResult.Success)
            .Callback<ApplicationUser, string>((u, p) => u.Id = 1);
        _userManagerMock.Setup(m => m.AddToRoleAsync(It.IsAny<ApplicationUser>(), dto.Role))
            .ReturnsAsync(IdentityResult.Success);

        var service = new AuthService(_userManagerMock.Object, _config);
        var result = await service.RegisterAsync(dto);

        Assert.NotNull(result);
        Assert.Contains("Exporter", result.Roles);
        _userManagerMock.Verify(m => m.AddToRoleAsync(It.IsAny<ApplicationUser>(), "Exporter"), Times.Once);
    }
}
