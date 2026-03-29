using FluentValidation;
using GlobalTrade.Client.Application.DTOs;
namespace GlobalTrade.Client.Application.Validators;
public class CreateClientDtoValidator : AbstractValidator<CreateClientDto>
{
    public CreateClientDtoValidator()
    {
        RuleFor(x => x.Nom).NotEmpty().MinimumLength(2).MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(200);
        RuleFor(x => x.Pays).NotEmpty();
    }
}
