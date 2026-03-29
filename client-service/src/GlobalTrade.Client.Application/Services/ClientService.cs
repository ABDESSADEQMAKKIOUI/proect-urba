using GlobalTrade.Client.Application.DTOs;
using GlobalTrade.Client.Application.Interfaces;
using GlobalTrade.Client.Domain.Exceptions;
using ClientEntity = GlobalTrade.Client.Domain.Entities.Client;
namespace GlobalTrade.Client.Application.Services;
public class ClientService : IClientService
{
    private readonly IClientRepository _repo;
    public ClientService(IClientRepository repo) => _repo = repo;

    public async Task<IEnumerable<ClientDto>> GetAllAsync()
    {
        var clients = await _repo.GetAllAsync();
        return clients.Select(ToDto);
    }

    public async Task<ClientDto?> GetByIdAsync(int id)
    {
        var client = await _repo.GetByIdAsync(id);
        if (client == null) throw new NotFoundException($"Client {id} not found");
        return ToDto(client);
    }

    public async Task<ClientDto> CreateAsync(CreateClientDto dto)
    {
        var existing = await _repo.GetByEmailAsync(dto.Email);
        if (existing != null) throw new ConflictException($"Email {dto.Email} already exists");
        var client = new ClientEntity
        {
            Nom = dto.Nom,
            Email = dto.Email,
            Telephone = dto.Telephone,
            Pays = dto.Pays,
            CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(client);
        return ToDto(client);
    }

    public async Task<ClientDto> UpdateAsync(int id, UpdateClientDto dto)
    {
        var client = await _repo.GetByIdAsync(id);
        if (client == null) throw new NotFoundException($"Client {id} not found");
        client.Nom = dto.Nom;
        client.Email = dto.Email;
        client.Telephone = dto.Telephone;
        client.Pays = dto.Pays;
        await _repo.UpdateAsync(client);
        return ToDto(client);
    }

    public async Task DeleteAsync(int id)
    {
        var client = await _repo.GetByIdAsync(id);
        if (client == null) throw new NotFoundException($"Client {id} not found");
        await _repo.DeleteAsync(client);
    }

    private static ClientDto ToDto(ClientEntity c) => new()
    {
        Id = c.Id, Nom = c.Nom, Email = c.Email,
        Telephone = c.Telephone, Pays = c.Pays, CreatedAt = c.CreatedAt
    };
}
