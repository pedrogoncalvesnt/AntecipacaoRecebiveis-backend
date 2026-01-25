using AntecipacaoRecebiveis.API.Extensions.DependencyInjection;
using AntecipacaoRecebiveis.API.Middlewares;
using Supabase;

AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var builder = WebApplication.CreateBuilder(args);

var supabaseUrl = builder.Configuration["SupabaseUrl"] 
    ?? throw new InvalidOperationException("SupabaseUrl não configurada");
var supabaseKey = builder.Configuration["SupabaseKey"] 
    ?? throw new InvalidOperationException("SupabaseKey não configurada");

builder.Services.AddScoped<Supabase.Client>(_ =>
    new Supabase.Client(
        supabaseUrl,
        supabaseKey,
        new SupabaseOptions
        {
            AutoRefreshToken = true,
            AutoConnectRealtime = true
        }));

// Dependency Injection Configuration
builder.Services.AddDatabaseConfiguration(builder.Configuration);
builder.Services.AddRepositories();
builder.Services.AddApplicationServices();
builder.Services.AddValidationConfiguration();

// API Configuration
builder.Services.AddApiConfiguration();
builder.Services.AddSwaggerConfiguration();
builder.Services.AddCorsConfiguration();

var app = builder.Build();

// Middleware
app.UseExceptionHandlingMiddleware();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("AllowAll");

app.UseAuthorization();

app.MapControllers();

app.Run();
