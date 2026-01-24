using AntecipacaoRecebiveis.Domain.Interfaces.Data;
using AntecipacaoRecebiveis.Domain.Interfaces.Repositories;
using AntecipacaoRecebiveis.Infrastructure;
using AntecipacaoRecebiveis.Infrastructure.Repositories;

namespace AntecipacaoRecebiveis.API.Extensions.DependencyInjection;

public static class RepositoryExtensions
{
    public static IServiceCollection AddRepositories(this IServiceCollection services)
    {
        services.AddScoped<IEmpresaRepository, EmpresaRepository>();
        services.AddScoped<INotaFiscalRepository, NotaFiscalRepository>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        return services;
    }
}
