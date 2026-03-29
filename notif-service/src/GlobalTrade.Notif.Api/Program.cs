using GlobalTrade.Notif.Application.Consumers;
using GlobalTrade.Notif.Application.Interfaces;
using GlobalTrade.Notif.Infrastructure.Data;
using GlobalTrade.Notif.Infrastructure.Email;
using GlobalTrade.Notif.Infrastructure.Repositories;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateLogger();
builder.Host.UseSerilog();

var connStr = builder.Configuration.GetConnectionString("NotifDb")!;
builder.Services.AddDbContext<NotifDbContext>(opts =>
    opts.UseMySql(connStr, new MySqlServerVersion(new Version(8, 0, 0)), o => o.EnableRetryOnFailure(3)));

var emailProvider = builder.Configuration["Email:Provider"] ?? "log";
if (emailProvider == "smtp")
    builder.Services.AddScoped<IEmailService, SmtpEmailService>();
else
    builder.Services.AddScoped<IEmailService, LogEmailService>();

builder.Services.AddScoped<INotificationLogRepository, NotificationLogRepository>();

builder.Services.AddMassTransit(x =>
{
    x.AddConsumer<OrderCreatedConsumer>();
    x.AddConsumer<OrderShippedConsumer>();
    x.UsingRabbitMq((ctx, cfg) =>
    {
        cfg.Host(builder.Configuration["RabbitMQ:Host"], "/", h =>
        {
            h.Username(builder.Configuration["RabbitMQ:User"]!);
            h.Password(builder.Configuration["RabbitMQ:Pass"]!);
        });
        cfg.ReceiveEndpoint("notif-order-created-queue", e =>
        {
            e.UseMessageRetry(r => r.Intervals(TimeSpan.FromSeconds(10), TimeSpan.FromSeconds(10), TimeSpan.FromSeconds(10)));
            e.ConfigureConsumer<OrderCreatedConsumer>(ctx);
        });
        cfg.ReceiveEndpoint("notif-order-shipped-queue", e =>
        {
            e.UseMessageRetry(r => r.Intervals(TimeSpan.FromSeconds(10), TimeSpan.FromSeconds(10), TimeSpan.FromSeconds(10)));
            e.ConfigureConsumer<OrderShippedConsumer>(ctx);
        });
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Notification API",
        Version = "v1",
        Description = "Service de notifications email — consomme les événements RabbitMQ (OrderCreated, OrderShipped) et envoie des emails aux clients.",
        Contact = new OpenApiContact { Name = "GlobalTrade Team", Email = "dev@globaltrade.ma" }
    });
});

var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var dbLog = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (int attempt = 1; attempt <= 10; attempt++)
    {
        try
        {
            scope.ServiceProvider.GetRequiredService<NotifDbContext>().Database.EnsureCreated();
            break;
        }
        catch (Exception ex) when (attempt < 10)
        {
            dbLog.LogWarning("DB not ready (attempt {Attempt}/10), retrying in 5s... {Message}", attempt, ex.Message);
            await Task.Delay(5000);
        }
        catch (Exception ex) { dbLog.LogError(ex, "DB init failed after 10 attempts"); }
    }
}

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Notification API v1");
    c.RoutePrefix = "swagger";
    c.DocumentTitle = "GlobalTrade — Notification API";
});
app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "notif" }));
app.MapControllers();
app.Run();

public partial class Program { }
