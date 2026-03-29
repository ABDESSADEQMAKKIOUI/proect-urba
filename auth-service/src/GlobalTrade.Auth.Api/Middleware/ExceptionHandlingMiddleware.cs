using GlobalTrade.Auth.Domain.Exceptions;
using System.Text.Json;
namespace GlobalTrade.Auth.Api.Middleware;
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }
    public async Task InvokeAsync(HttpContext context)
    {
        try { await _next(context); }
        catch (NotFoundException ex)
        {
            _logger.LogWarning(ex, "Not found");
            await WriteProblem(context, 404, "Not Found", ex.Message);
        }
        catch (ConflictException ex)
        {
            _logger.LogWarning(ex, "Conflict");
            await WriteProblem(context, 409, "Conflict", ex.Message);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning(ex, "Unauthorized");
            await WriteProblem(context, 401, "Unauthorized", ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error");
            await WriteProblem(context, 500, "Internal Server Error", "An unexpected error occurred");
        }
    }
    private static async Task WriteProblem(HttpContext context, int status, string title, string detail)
    {
        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";
        var problem = new { type = $"https://httpstatuses.com/{status}", title, status, detail };
        await context.Response.WriteAsync(JsonSerializer.Serialize(problem));
    }
}
