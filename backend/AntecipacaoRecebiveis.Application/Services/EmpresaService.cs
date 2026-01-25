using AntecipacaoRecebiveis.Domain.DTOs;
using AntecipacaoRecebiveis.Domain.Entities;
using AntecipacaoRecebiveis.Domain.Enums;
using AntecipacaoRecebiveis.Domain.Interfaces.Data;
using AntecipacaoRecebiveis.Domain.Interfaces.Repositories;
using AntecipacaoRecebiveis.Domain.Interfaces.Services;
using AntecipacaoRecebiveis.Domain.Requests;
using FluentValidation;

namespace AntecipacaoRecebiveis.Application.Services;

public class EmpresaService : IEmpresaService
{
    private readonly IEmpresaRepository _empresaRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<CriarEmpresaRequest> _criarEmpresaValidator;

    public EmpresaService(
        IEmpresaRepository empresaRepository, 
        IUnitOfWork unitOfWork,
        IValidator<CriarEmpresaRequest> criarEmpresaValidator)
    {
        _empresaRepository = empresaRepository;
        _unitOfWork = unitOfWork;
        _criarEmpresaValidator = criarEmpresaValidator;
    }

    public async Task<EmpresaDto> CriarEmpresa(CriarEmpresaRequest request)
    {
        var validationResult = await _criarEmpresaValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            var errors = string.Join("; ", validationResult.Errors.Select(e => e.ErrorMessage));
            throw new ValidationException(errors);
        }

        var empresa = await _empresaRepository.CadastrarEmpresaAsync(request);
        await _unitOfWork.SaveChangesAsync();

        return empresa.MapToDto();
    }

    public async Task<Empresa?> ObterEmpresaPorId(Guid id)
    {
        var empresa = await _empresaRepository.ObterEmpresaPorIdAsync(id);

        if (empresa == null) return null;

        return empresa;
    }

    public async Task<IEnumerable<EmpresaDto>> ListarEmpresas()
    {
        var empresas = await _empresaRepository.ListarTodasAsync();
        return empresas.Select(e => e.MapToDto());
    }
}
