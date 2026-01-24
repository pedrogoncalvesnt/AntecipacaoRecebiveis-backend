using AntecipacaoRecebiveis.Domain.Entities;
using FluentValidation;

namespace AntecipacaoRecebiveis.Application.Validators;

public class AdicionarNotaCarrinhoValidator : AbstractValidator<(Guid empresaId, Guid notaId, NotaFiscal nota, Empresa empresa, decimal totalAtual)>
{
    public AdicionarNotaCarrinhoValidator()
    {
        RuleFor(x => x.nota)
            .NotNull()
            .WithMessage("Nota fiscal não encontrada.");

        RuleFor(x => x.empresa)
            .NotNull()
            .WithMessage("Empresa não encontrada.");

        RuleFor(x => x.nota)
            .Must(nota => nota != null && nota.EstaValida())
            .WithMessage("Nota fiscal não está válida. A data de vencimento deve ser futura.");

        RuleFor(x => x.nota)
            .Must(nota => nota != null && !nota.Antecipada)
            .WithMessage("Nota fiscal já foi antecipada.");

        RuleFor(x => x.nota)
            .Must(nota => nota != null && !nota.CarrinhoId.HasValue)
            .WithMessage("Nota fiscal já está em um carrinho.");

        RuleFor(x => x)
            .Must(x => x.nota != null && x.nota.EmpresaId == x.empresaId)
            .WithMessage("Nota fiscal não pertence a esta empresa.");

        RuleFor(x => x)
            .Must(x => x.empresa != null && x.nota != null && (x.totalAtual + x.nota.Valor) <= x.empresa.Limite)
            .WithMessage("Valor total do carrinho excede o limite de crédito da empresa.");
    }
}
