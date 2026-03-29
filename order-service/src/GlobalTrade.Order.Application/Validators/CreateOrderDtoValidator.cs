using FluentValidation;
using GlobalTrade.Order.Application.DTOs;
namespace GlobalTrade.Order.Application.Validators;
public class CreateOrderDtoValidator : AbstractValidator<CreateOrderDto>
{
    private static readonly string[] AllowedCurrencies = { "EUR", "USD", "MAD" };
    public CreateOrderDtoValidator()
    {
        RuleFor(x => x.ClientId).GreaterThan(0);
        RuleFor(x => x.ClientEmail).NotEmpty().EmailAddress();
        RuleFor(x => x.Currency).Must(c => AllowedCurrencies.Contains(c)).WithMessage("Currency must be EUR, USD, or MAD");
        RuleFor(x => x.Lines).NotEmpty().WithMessage("Order must have at least one line");
        RuleForEach(x => x.Lines).ChildRules(line =>
        {
            line.RuleFor(l => l.ProductName).NotEmpty();
            line.RuleFor(l => l.Quantity).GreaterThan(0);
            line.RuleFor(l => l.UnitPrice).GreaterThan(0);
        });
    }
}
