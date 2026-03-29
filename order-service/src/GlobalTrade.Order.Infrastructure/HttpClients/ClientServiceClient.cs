using GlobalTrade.Order.Application.Interfaces;
namespace GlobalTrade.Order.Infrastructure.HttpClients;
public class ClientServiceClient : IClientServiceClient
{
    private readonly HttpClient _http;
    public ClientServiceClient(HttpClient http) => _http = http;

    public async Task<bool> ClientExistsAsync(int clientId)
    {
        try
        {
            var response = await _http.GetAsync($"/api/clients/{clientId}");
            return response.IsSuccessStatusCode;
        }
        catch { return false; }
    }
}
