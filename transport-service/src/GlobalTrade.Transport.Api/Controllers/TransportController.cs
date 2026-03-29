using GlobalTrade.Transport.Application.Interfaces;
using GlobalTrade.Transport.Domain.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace GlobalTrade.Transport.Api.Controllers;
[ApiController]
[Route("api/transport")]
public class TransportController : ControllerBase
{
    private readonly ITransportService _service;
    public TransportController(ITransportService service) => _service = service;

    [HttpGet("quote")]
    [Authorize]
    public async Task<IActionResult> GetQuote([FromQuery] string originCountry, [FromQuery] string destinationCountry, [FromQuery] decimal weightKg)
    {
        var request = new QuoteRequest { OriginCountry = originCountry, DestinationCountry = destinationCountry, WeightKg = weightKg };
        var quotes = await _service.GetQuoteAsync(request);
        return Ok(quotes);
    }

    [HttpGet("carriers")]
    [Authorize]
    public async Task<IActionResult> GetCarriers()
    {
        var carriers = await _service.GetCarriersAsync();
        return Ok(carriers);
    }
}
