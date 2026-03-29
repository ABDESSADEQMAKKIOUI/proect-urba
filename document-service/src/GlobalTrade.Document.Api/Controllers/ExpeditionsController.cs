using GlobalTrade.Document.Application.DTOs;
using GlobalTrade.Document.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace GlobalTrade.Document.Api.Controllers;
[ApiController]
[Route("api/expeditions")]
public class ExpeditionsController : ControllerBase
{
    private readonly IExpeditionService _service;
    public ExpeditionsController(IExpeditionService service) => _service = service;

    [HttpPost]
    [Authorize(Roles = "Admin,Exporter")]
    public async Task<IActionResult> Create([FromBody] CreateExpeditionDto dto)
        => StatusCode(201, await _service.CreateAsync(dto));

    [HttpGet("order/{orderId}")]
    [Authorize]
    public async Task<IActionResult> GetByOrder(int orderId)
        => Ok(await _service.GetByOrderIdAsync(orderId));
}
