using AntecipacaoRecebiveis.Application.Services;
using AntecipacaoRecebiveis.Domain.Interfaces.Services;

namespace AntecipacaoRecebiveis.API.Extensions.DependencyInjection;

public static class ServiceExtensions
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddScoped<IEmpresaService, EmpresaService>();
        services.AddScoped<INotaFiscalService, NotaFiscalService>();

        return services;
    }
}
