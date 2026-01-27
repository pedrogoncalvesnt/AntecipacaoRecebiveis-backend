import api from "@/lib/axios"
import type {
  EmpresaDto,
  CriarEmpresaRequest,
  NotaFiscalDto,
  EfetivacaoAntecipacaoResponse,
} from "@/types"

export const empresaService = {
  async criar(data: CriarEmpresaRequest): Promise<EmpresaDto> {
    const response = await api.post<EmpresaDto>("/api/empresas", data)
    return response.data
  },

  async obterPorId(empresaId: string): Promise<EmpresaDto> {
    const response = await api.get<EmpresaDto>(`/api/empresas/${empresaId}`)
    return response.data
  },

  async listar(): Promise<EmpresaDto[]> {
    const response = await api.get<EmpresaDto[]>("/api/empresas")
    return response.data
  },

  async listarCarrinho(empresaId: string): Promise<NotaFiscalDto[]> {
    const response = await api.get<NotaFiscalDto[]>(
      `/api/empresas/${empresaId}/carrinho`
    )
    return response.data
  },

  async adicionarNotaCarrinho(
    empresaId: string,
    notaFiscalId: string
  ): Promise<NotaFiscalDto> {
    const response = await api.post<NotaFiscalDto>(
      `/api/empresas/${empresaId}/carrinho/notas/${notaFiscalId}`
    )
    return response.data
  },

  async removerNotaCarrinho(
    empresaId: string,
    notaFiscalId: string
  ): Promise<void> {
    await api.delete(
      `/api/empresas/${empresaId}/carrinho/notas/${notaFiscalId}`
    )
  },

  async efetivarAntecipacao(
    empresaId: string
  ): Promise<EfetivacaoAntecipacaoResponse> {
    const response = await api.post<any>(
      `/api/empresas/efetivar-antecipacao?empresaId=${empresaId}`
    )
    
    // Transformar snake_case para PascalCase
    const data = response.data
    return {
      Cnpj: data.cnpj,
      Limite: data.limite,
      TotalBruto: data.total_bruto,
      TotalLiquido: data.total_liquido,
      NotasFiscais: data.notas_fiscais?.map((nota: any) => ({
        Numero: nota.numero,
        ValorBruto: nota.valor_bruto,
        ValorLiquido: nota.valor_liquido,
      })) || []
    }
  },
}
