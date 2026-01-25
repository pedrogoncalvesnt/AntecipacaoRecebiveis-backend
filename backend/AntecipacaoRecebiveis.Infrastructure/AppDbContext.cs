using AntecipacaoRecebiveis.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AntecipacaoRecebiveis.Infrastructure;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Empresa> Empresas => Set<Empresa>();
    public DbSet<NotaFiscal> NotasFiscais => Set<NotaFiscal>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder
            .Properties<DateTime>()
            .HaveColumnType("timestamp without time zone");
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Empresa>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id).IsRequired();
            entity.Property(e => e.CreatedAt).IsRequired();
            entity.Property(e => e.Cnpj).IsRequired().HasMaxLength(18);
            entity.Property(e => e.Nome).IsRequired().HasMaxLength(200);
            entity.Property(e => e.FaturamentoMensal).IsRequired().HasPrecision(18, 2);
            entity.Property(e => e.Ramo).IsRequired();

            
            entity.Ignore(e => e.Limite); // Limite é calculado, não persistido

            entity.HasMany(e => e.NotasFiscais)
                  .WithOne(n => n.Empresa!)
                  .HasForeignKey(n => n.EmpresaId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<NotaFiscal>(entity =>
        {
            entity.HasKey(n => n.Id);

            entity.Property(n => n.Id).IsRequired();
            entity.Property(n => n.CreatedAt).IsRequired();
            entity.Property(n => n.EmpresaId).IsRequired();
            entity.Property(n => n.Numero).IsRequired().HasMaxLength(50);
            entity.Property(n => n.Valor).IsRequired().HasPrecision(18, 2);
            entity.Property(n => n.DataVencimento).IsRequired();
            entity.Property(n => n.Antecipada).IsRequired().HasDefaultValue(false);
            entity.Property(n => n.CarrinhoId);

            entity.HasOne(n => n.Empresa)
                  .WithMany(e => e.NotasFiscais)
                  .HasForeignKey(n => n.EmpresaId)
                  .OnDelete(DeleteBehavior.Cascade);

            // Índices para performance
            entity.HasIndex(n => n.EmpresaId);
            entity.HasIndex(n => n.CarrinhoId).HasFilter("\"CarrinhoId\" IS NOT NULL");
        });
    }
}
