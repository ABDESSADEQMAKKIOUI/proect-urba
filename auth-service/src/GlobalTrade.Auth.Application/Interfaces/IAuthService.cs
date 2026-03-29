using GlobalTrade.Auth.Application.DTOs;
namespace GlobalTrade.Auth.Application.Interfaces;
public interface IAuthService
{
    Task<AuthResponseDto?> LoginAsync(LoginDto dto);
    Task<UserDto> RegisterAsync(RegisterDto dto);
    Task<UserDto?> GetCurrentUserAsync(string userId);
}
