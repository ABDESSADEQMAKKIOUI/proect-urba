using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using GlobalTrade.Document.Application.DTOs;
using GlobalTrade.Document.Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace GlobalTrade.Document.Infrastructure.HttpClients;

public class OrderServiceClient : IOrderServiceClient
{
    private readonly HttpClient _http;
    private readonly string _serviceToken;
    private static readonly JsonSerializerOptions _json = new() { PropertyNameCaseInsensitive = true };

    public OrderServiceClient(HttpClient http, IConfiguration config)
    {
        _http = http;
        _serviceToken = GenerateServiceToken(config);
    }

    public async Task<OrderData?> GetOrderAsync(int orderId)
    {
        try
        {
            var request = new HttpRequestMessage(HttpMethod.Get, $"/api/orders/{orderId}");
            request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _serviceToken);
            var response = await _http.SendAsync(request);
            if (!response.IsSuccessStatusCode) return null;
            var json = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<OrderData>(json, _json);
        }
        catch { return null; }
    }

    private static string GenerateServiceToken(IConfiguration config)
    {
        var secret   = config["Jwt:Secret"]!;
        var issuer   = config["Jwt:Issuer"]!;
        var audience = config["Jwt:Audience"]!;
        var key      = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds    = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, "document-service"),
            new Claim(ClaimTypes.Role, "Exporter"),
        };

        var token = new JwtSecurityToken(
            issuer:   issuer,
            audience: audience,
            claims:   claims,
            expires:  DateTime.UtcNow.AddYears(1),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
