using GlobalTrade.Order.Application.DTOs;
using GlobalTrade.Order.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace GlobalTrade.Order.Api.Controllers;
[ApiController]
[Route("api/demands")]
[Authorize]
public class DemandsController : ControllerBase
{
    private readonly IDemandService _service;
    public DemandsController(IDemandService service) => _service = service;

    [HttpGet]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("my")]
    [Authorize(Roles = "Client")]
    public async Task<IActionResult> GetMy()
    {
        var email = User.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(email)) return Unauthorized();
        return Ok(await _service.GetByClientEmailAsync(email));
    }

    [HttpGet("pending-quotes")]
    [Authorize(Roles = "Transitaire,Admin")]
    public async Task<IActionResult> GetPendingQuotes() =>
        Ok(await _service.GetPendingQuotesAsync());

    [HttpGet("for-transitaire")]
    [Authorize(Roles = "Transitaire,Admin")]
    public async Task<IActionResult> GetForTransitaire() =>
        Ok(await _service.GetForTransitaireAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var demand = await _service.GetByIdAsync(id);
        return demand == null ? NotFound() : Ok(demand);
    }

    [HttpPost]
    [Authorize(Roles = "Client,Exporter,Admin")]
    public async Task<IActionResult> Create([FromBody] CreateDemandDto dto)
    {
        if (string.IsNullOrEmpty(dto.ClientEmail))
            dto.ClientEmail = User.FindFirstValue(ClaimTypes.Email) ?? string.Empty;
        var result = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPost("{id}/verify-stock")]
    [Authorize(Roles = "Exporter,Admin")]
    public async Task<IActionResult> VerifyStock(int id) =>
        Ok(await _service.VerifyStockAsync(id));

    [HttpPost("{id}/submit-freight")]
    [Authorize(Roles = "Transitaire,Admin")]
    public async Task<IActionResult> SubmitFreight(int id, [FromBody] SubmitFreightDto dto) =>
        Ok(await _service.SubmitFreightAsync(id, dto));

    [HttpPost("{id}/send-offer")]
    [Authorize(Roles = "Exporter,Admin")]
    public async Task<IActionResult> SendOffer(int id) =>
        Ok(await _service.SendOfferAsync(id));

    [HttpPost("{id}/confirm")]
    [Authorize(Roles = "Client,Admin")]
    public async Task<IActionResult> ConfirmOrder(int id) =>
        Ok(await _service.ConfirmOrderAsync(id));

    [HttpPost("{id}/ship")]
    [Authorize(Roles = "Exporter,Admin")]
    public async Task<IActionResult> Ship(int id) =>
        Ok(await _service.ShipAsync(id));
}
