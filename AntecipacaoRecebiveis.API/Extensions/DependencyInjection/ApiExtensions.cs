using System.Text.Json.Serialization;

namespace AntecipacaoRecebiveis.API.Extensions.DependencyInjection;

public static class ApiExtensions
{
    public static IServiceCollection AddApiConfiguration(this IServiceCollection services)
    {
        services.AddControllers()
            .AddJsonOptions(options =>
            {
                options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
                options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
                options.JsonSerializerOptions.PropertyNamingPolicy = null; // Mantém PascalCase
            });

        services.AddEndpointsApiExplorer();
        
        return services;
    }

    public static IServiceCollection AddSwaggerConfiguration(this IServiceCollection services)
    {
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
            {
                Title = "API de Antecipação de Recebíveis",
                Version = "v1",
                Description = "API para gestão de antecipação de recebíveis de notas fiscais",
                Contact = new Microsoft.OpenApi.Models.OpenApiContact
                {
                    Name = "Equipe de Desenvolvimento",
                    Email = "contato@antecipacao.com"
                }
            });
        });

        return services;
    }

    public static IServiceCollection AddCorsConfiguration(this IServiceCollection services)
    {
        services.AddCors(options =>
        {
            options.AddPolicy("AllowAll", builder =>
            {
                builder.AllowAnyOrigin()
                       .AllowAnyMethod()
                       .AllowAnyHeader();
            });
        });

        return services;
    }
}
