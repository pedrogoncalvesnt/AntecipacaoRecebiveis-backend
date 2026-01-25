using AntecipacaoRecebiveis.Domain.DTOs;
using AntecipacaoRecebiveis.Domain.Entities;
using AntecipacaoRecebiveis.Domain.Interfaces.Data;
using AntecipacaoRecebiveis.Domain.Interfaces.Repositories;
using AntecipacaoRecebiveis.Domain.Interfaces.Services;
using AntecipacaoRecebiveis.Domain.Requests;
using FluentValidation;

namespace AntecipacaoRecebiveis.Application.Services;

public class NotaFiscalService : INotaFiscalService
{
    private readonly INotaFiscalRepository _NFRepository;
    private readonly IEmpresaRepository _EmpresaRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<CriarNotaFiscalRequest> _criarNotaValidator;

    public NotaFiscalService(
        INotaFiscalRepository nfRepository, 
        IEmpresaRepository empresaRepository, 
        IUnitOfWork unitOfWork,
        IValidator<CriarNotaFiscalRequest> criarNotaValidator)
    {
        _NFRepository = nfRepository;
        _EmpresaRepository = empresaRepository;
        _unitOfWork = unitOfWork;
        _criarNotaValidator = criarNotaValidator;
    }

    public async Task<NotaFiscalDto> CriarNotaFiscal(CriarNotaFiscalRequest request)
    {
        var validationResult = await _criarNotaValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            var errors = string.Join("; ", validationResult.Errors.Select(e => e.ErrorMessage));
            throw new ValidationException(errors);
        }

        var empresa = await _EmpresaRepository.ObterEmpresaPorIdAsync(request.EmpresaId);
        if (empresa == null)
            throw new ArgumentException("Empresa não encontrada.", nameof(request.EmpresaId));

        var notasExistentes = await _NFRepository.ObterPorEmpresaIdAsync(request.EmpresaId);
        if (notasExistentes.Any(n => n.Numero == request.Numero))
            throw new InvalidOperationException($"Já existe uma nota fiscal com o número '{request.Numero}' para esta empresa.");

        var nota = NotaFiscal.FromRequest(request);
        var created = await _NFRepository.CadastrarAsync(nota);
        await _unitOfWork.SaveChangesAsync();
        return MapToDto(created);
    }

    public async Task<NotaFiscalDto?> ObterNFPorId(Guid id)
    {
        var nota = await _NFRepository.ObterPorIdAsync(id);
        return nota == null ? null : MapToDto(nota);
    }

    public async Task<IEnumerable<NotaFiscalDto>> ObterPorEmpresaIdAsync(Guid empresaId)
    {
        var notas = await _NFRepository.ObterPorEmpresaIdAsync(empresaId);
        return notas.Select(MapToDto);
    }

    public async Task<NotaFiscalDto?> AdicionarNotaExistenteAoCarrinhoAsync(Guid empresaId, Guid notaId)
    {
        var empresa = await _EmpresaRepository.ObterEmpresaPorIdAsync(empresaId);
        var nota = await _NFRepository.ObterPorIdAsync(notaId);
        var totalAtual = await _NFRepository.SomarValorPorCarrinhoIdAsync(empresaId);

        var validator = new Validators.AdicionarNotaCarrinhoValidator();
        var validationResult = await validator.ValidateAsync((empresaId, notaId, nota!, empresa!, totalAtual));

        if (!validationResult.IsValid)
            return null;

        nota!.CarrinhoId = empresaId;
        await _NFRepository.AtualizarAsync(nota);
        await _unitOfWork.SaveChangesAsync();
        return MapToDto(nota);
    }

    public async Task<bool> RemoverDoCarrinhoAsync(Guid empresaId, Guid notaId)
    {
        var nota = await _NFRepository.ObterPorIdAsync(notaId);
        if (nota == null) return false;
        if (nota.CarrinhoId != empresaId) return false;
        nota.CarrinhoId = null; // desassociar do carrinho
        await _NFRepository.AtualizarAsync(nota);
        await _unitOfWork.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<NotaFiscalDto>> ObterCarrinhoAsync(Guid empresaId)
    {
        var notas = await _NFRepository.ObterPorCarrinhoIdAsync(empresaId);
        return notas.Select(MapToDto);
    }

    public async Task<EfetivacaoAntecipacaoResponse> EfetivarAntecipacaoAsync(Guid empresaId)
    {
        var empresa = await _EmpresaRepository.ObterEmpresaPorIdAsync(empresaId);
        if (empresa is null)
            return new EfetivacaoAntecipacaoResponse("", 0m, Array.Empty<NotaFiscalAntecipadaItem>(), 0m, 0m);

        var notas = (await _NFRepository.ObterPorCarrinhoIdAsync(empresaId))
            .Where(n => !n.Antecipada)
            .ToList();

        if (notas.Count == 0)
        {
            return new EfetivacaoAntecipacaoResponse(
                empresa.Cnpj,
                empresa.Limite,
                Array.Empty<NotaFiscalAntecipadaItem>(),
                0m,
                0m
            );
        }

        var taxaMensal = 0.0465m; // 4,65% ao mês
        var hoje = DateTime.UtcNow.Date;

        var itens = new List<NotaFiscalAntecipadaItem>();
        decimal totalLiquido = 0m;
        decimal totalBruto = 0m;

        foreach (var nf in notas)
        {
            ProcessaAntecipacao(taxaMensal, hoje, itens, ref totalLiquido, ref totalBruto, nf);
            nf.MarcarComoAntecipada();
            
            await _NFRepository.AtualizarAsync(nf);
        }

        await _unitOfWork.SaveChangesAsync();

        return new EfetivacaoAntecipacaoResponse(
            empresa.Cnpj,
            empresa.Limite,
            itens,
            decimal.Round(totalLiquido, 2),
            decimal.Round(totalBruto, 2)
        );
    }

    private static void ProcessaAntecipacao(decimal taxaMensal, DateTime hoje, List<NotaFiscalAntecipadaItem> itens, ref decimal totalLiquido, ref decimal totalBruto, NotaFiscal nf)
    {
        var prazoDias = (nf.DataVencimento.Date - hoje).TotalDays;
        if (prazoDias < 0) prazoDias = 0;

        var meses = (decimal)prazoDias / 30m;
        var fator = (decimal)Math.Pow((double)(1 + taxaMensal), (double)meses);

        var valorPresente = nf.Valor / fator;
        var valorLiquido = Math.Round(valorPresente, 2, MidpointRounding.AwayFromZero);
        var valorBruto = nf.Valor;

        itens.Add(new NotaFiscalAntecipadaItem(
            nf.Numero,
            valorBruto,
            valorLiquido
        ));

        totalLiquido += valorLiquido;
        totalBruto += valorBruto;
    }

    private static NotaFiscalDto MapToDto(NotaFiscal nota)
        => new NotaFiscalDto(nota.Id, nota.EmpresaId, nota.Numero, nota.Valor, nota.DataVencimento, nota.CarrinhoId, nota.Antecipada);
}
