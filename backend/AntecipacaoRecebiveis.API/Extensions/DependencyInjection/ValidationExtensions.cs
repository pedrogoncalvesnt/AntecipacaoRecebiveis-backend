using AntecipacaoRecebiveis.Application.Validators;
using FluentValidation;

namespace AntecipacaoRecebiveis.API.Extensions.DependencyInjection;

public static class ValidationExtensions
{
    public static IServiceCollection AddValidationConfiguration(this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<CriarNotaFiscalRequestValidator>(
            ServiceLifetime.Scoped
        );

        return services;
    }
}
