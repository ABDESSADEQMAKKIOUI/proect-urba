using System.Text;
using FluentValidation;
using FluentValidation.AspNetCore;
using GlobalTrade.Auth.Api.Middleware;
using GlobalTrade.Auth.Application.Interfaces;
using GlobalTrade.Auth.Application.Services;
using GlobalTrade.Auth.Application.Validators;
using GlobalTrade.Auth.Domain.Entities;
using GlobalTrade.Auth.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .WriteTo.Console()
    .CreateLogger();
builder.Host.UseSerilog();

var connStr = builder.Configuration.GetConnectionString("AuthDb")!;
builder.Services.AddDbContext<AuthDbContext>(opts =>
    opts.UseMySql(connStr, new MySqlServerVersion(new Version(8, 0, 0)), o => o.EnableRetryOnFailure(3)));

builder.Services.AddIdentity<ApplicationUser, IdentityRole<int>>(opts =>
{
    opts.Password.RequireDigit = true;
    opts.Password.RequireLowercase = false;
    opts.Password.RequireUppercase = true;
    opts.Password.RequireNonAlphanumeric = true;
    opts.Password.RequiredLength = 8;
})
.AddEntityFrameworkStores<AuthDbContext>()
.AddDefaultTokenProviders();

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
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"],
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ValidateLifetime = true
    };
});

builder.Services.AddAuthorization();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<LoginDtoValidator>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Auth API",
        Version = "v1",
        Description = "Service d'authentification et de gestion des utilisateurs — inscription, connexion, émission de tokens JWT.",
        Contact = new OpenApiContact { Name = "GlobalTrade Team", Email = "dev@globaltrade.ma" }
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Token JWT obtenu via POST /api/auth/login"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            Array.Empty<string>()
        }
    });
    var xmlPath = Path.Combine(AppContext.BaseDirectory, $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml");
    if (File.Exists(xmlPath)) c.IncludeXmlComments(xmlPath, includeControllerXmlComments: true);
});
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("http://localhost:3000").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var seedLog = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (int attempt = 1; attempt <= 10; attempt++)
    {
        try
        {
            var db  = scope.ServiceProvider.GetRequiredService<AuthDbContext>();
            var env = scope.ServiceProvider.GetRequiredService<IWebHostEnvironment>();
            // In Development, drop + recreate so schema changes (new columns) are applied automatically.
            // In Production, use EF migrations instead.
            if (env.IsDevelopment())
            {
                db.Database.EnsureDeleted();
            }
            db.Database.EnsureCreated();
            var userMgr = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var roleMgr = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<int>>>();
            var cfg     = scope.ServiceProvider.GetRequiredService<IConfiguration>();
            await DataSeeder.SeedAsync(userMgr, roleMgr, cfg, seedLog);
            break;
        }
        catch (Exception ex) when (attempt < 10)
        {
            seedLog.LogWarning("DB not ready (attempt {Attempt}/10), retrying in 5s... {Message}", attempt, ex.Message);
            await Task.Delay(5000);
        }
        catch (Exception ex)
        {
            seedLog.LogError(ex, "DB init failed after 10 attempts");
        }
    }
}

app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseCors();
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Auth API v1");
    c.RoutePrefix = "swagger";
    c.DocumentTitle = "GlobalTrade — Auth API";
});
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));

app.Run();

public partial class Program { }
