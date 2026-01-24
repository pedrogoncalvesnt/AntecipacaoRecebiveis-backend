using AntecipacaoRecebiveis.Domain.Requests;
using FluentValidation;

namespace AntecipacaoRecebiveis.Application.Validators;

public class CriarEmpresaRequestValidator : AbstractValidator<CriarEmpresaRequest>
{
    public CriarEmpresaRequestValidator()
    {
        RuleFor(x => x.Cnpj)
            .NotEmpty()
            .WithMessage("CNPJ é obrigatório.")
            .Length(14, 18)
            .WithMessage("CNPJ deve ter entre 14 e 18 caracteres.");

        RuleFor(x => x.Nome)
            .NotEmpty()
            .WithMessage("Nome da empresa é obrigatório.")
            .MaximumLength(200)
            .WithMessage("Nome da empresa não pode exceder 200 caracteres.");

        RuleFor(x => x.FaturamentoMensal)
            .GreaterThanOrEqualTo(0)
            .WithMessage("Faturamento mensal deve ser maior ou igual a zero.")
            .LessThanOrEqualTo(99999999.99m)
            .WithMessage("Faturamento mensal não pode exceder 99.999.999,99.");

        RuleFor(x => x.Ramo)
            .IsInEnum()
            .WithMessage("Ramo de atividade inválido.");
    }
}
