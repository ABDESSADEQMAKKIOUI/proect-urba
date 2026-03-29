using GlobalTrade.Client.Domain.Exceptions;
using System.Text.Json;
namespace GlobalTrade.Client.Api.Middleware;
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    { _next = next; _logger = logger; }
    public async Task InvokeAsync(HttpContext context)
    {
        try { await _next(context); }
        catch (NotFoundException ex) { await WriteProblem(context, 404, "Not Found", ex.Message); }
        catch (ConflictException ex) { await WriteProblem(context, 409, "Conflict", ex.Message); }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error");
            await WriteProblem(context, 500, "Internal Server Error", "An unexpected error occurred");
        }
    }
    private static async Task WriteProblem(HttpContext ctx, int status, string title, string detail)
    {
        ctx.Response.StatusCode = status;
        ctx.Response.ContentType = "application/problem+json";
        await ctx.Response.WriteAsync(JsonSerializer.Serialize(new { type = $"https://httpstatuses.com/{status}", title, status, detail }));
    }
}
