using AntecipacaoRecebiveis.Domain.Requests;
using FluentValidation;

namespace AntecipacaoRecebiveis.Application.Validators;

public class CriarNotaFiscalRequestValidator : AbstractValidator<CriarNotaFiscalRequest>
{
    public CriarNotaFiscalRequestValidator()
    {
        RuleFor(x => x.EmpresaId)
            .NotEmpty()
            .WithMessage("EmpresaId é obrigatório.");

        RuleFor(x => x.Numero)
            .NotEmpty()
            .WithMessage("Número da nota fiscal não pode ser vazio.")
            .MaximumLength(50)
            .WithMessage("Número da nota fiscal não pode exceder 50 caracteres.");

        RuleFor(x => x.Valor)
            .GreaterThan(0)
            .WithMessage("Valor da nota fiscal deve ser maior que zero.")
            .LessThanOrEqualTo(9999999.99m)
            .WithMessage("Valor da nota fiscal não pode exceder 9.999.999,99.");

        RuleFor(x => x.DataVencimento)
            .GreaterThan(DateTime.UtcNow.Date)
            .WithMessage("Data de vencimento deve ser maior que a data atual.");
    }
}
