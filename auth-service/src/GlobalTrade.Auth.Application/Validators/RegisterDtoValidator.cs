using FluentValidation;
using GlobalTrade.Auth.Application.DTOs;
namespace GlobalTrade.Auth.Application.Validators;
public class RegisterDtoValidator : AbstractValidator<RegisterDto>
{
    private static readonly string[] AllowedRoles = { "Admin", "Exporter", "Client" };
    public RegisterDtoValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty().MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Password must contain uppercase letter")
            .Matches("[0-9]").WithMessage("Password must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Password must contain special character");
        RuleFor(x => x.Role).NotEmpty().Must(r => AllowedRoles.Contains(r))
            .WithMessage("Role must be Admin, Exporter, or Client");
    }
}
