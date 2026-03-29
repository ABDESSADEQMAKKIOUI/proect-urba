using System.Text;
using GlobalTrade.Document.Api.Middleware;
using GlobalTrade.Document.Application.Consumers;
using GlobalTrade.Document.Application.Interfaces;
using GlobalTrade.Document.Application.Services;
using GlobalTrade.Document.Infrastructure.Data;
using GlobalTrade.Document.Infrastructure.HttpClients;
using GlobalTrade.Document.Infrastructure.Pdf;
using GlobalTrade.Document.Infrastructure.Repositories;
using MassTransit;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
Log.Logger = new LoggerConfiguration().WriteTo.Console().CreateLogger();
builder.Host.UseSerilog();

var connStr = builder.Configuration.GetConnectionString("DocsDb")!;
builder.Services.AddDbContext<DocumentDbContext>(opts =>
    opts.UseMySql(connStr, new MySqlServerVersion(new Version(8, 0, 0)), o => o.EnableRetryOnFailure(3)));

var jwtSecret = builder.Configuration["Jwt:Secret"]!;
builder.Services.AddAuthentication(opts =>
{
    opts.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    opts.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(opts =>
{
    opts.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidateAudience = true, ValidAudience = builder.Configuration["Jwt:Audience"],
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ValidateLifetime = true
    };
});
builder.Services.AddAuthorization();
builder.Services.AddScoped<IDocumentRepository, DocumentRepository>();
builder.Services.AddScoped<IExpeditionRepository, ExpeditionRepository>();
builder.Services.AddScoped<IPdfGenerator, QuestPdfGenerator>();
builder.Services.AddScoped<IDocumentService, DocumentService>();
builder.Services.AddScoped<IExpeditionService, ExpeditionService>();
builder.Services.AddHttpClient<IOrderServiceClient, OrderServiceClient>(c =>
    c.BaseAddress = new Uri(builder.Configuration["ExternalServices:OrderApi"]!));

builder.Services.AddMassTransit(x =>
{
    x.AddConsumer<OrderCreatedConsumer>();
    x.UsingRabbitMq((ctx, cfg) =>
    {
        cfg.Host(builder.Configuration["RabbitMQ:Host"], "/", h =>
        {
            h.Username(builder.Configuration["RabbitMQ:User"]!);
            h.Password(builder.Configuration["RabbitMQ:Pass"]!);
        });
        cfg.ReceiveEndpoint("document-order-created-queue", e =>
        {
            e.UseMessageRetry(r => r.Intervals(TimeSpan.FromSeconds(5), TimeSpan.FromSeconds(5), TimeSpan.FromSeconds(5)));
            e.ConfigureConsumer<OrderCreatedConsumer>(ctx);
        });
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Document API",
        Version = "v1",
        Description = "Génération de documents PDF export (Facture, Proforma, Déclaration douanière, Liste de colisage) et bundle ZIP. Gestion des expéditions.",
        Contact = new OpenApiContact { Name = "GlobalTrade Team", Email = "dev@globaltrade.ma" }
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT", Description = "Token JWT" });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } }, Array.Empty<string>() }
    });
    var xmlPath = Path.Combine(AppContext.BaseDirectory, $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml");
    if (File.Exists(xmlPath)) c.IncludeXmlComments(xmlPath, includeControllerXmlComments: true);
});

var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var dbLog = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (int attempt = 1; attempt <= 10; attempt++)
    {
        try
        {
            scope.ServiceProvider.GetRequiredService<DocumentDbContext>().Database.EnsureCreated();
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

app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Document API v1");
    c.RoutePrefix = "swagger";
    c.DocumentTitle = "GlobalTrade — Document API";
});
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));
app.Run();

public partial class Program { }
