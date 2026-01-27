import api from "@/lib/axios"
import type { NotaFiscalDto, CriarNotaFiscalRequest } from "@/types"

export const notaFiscalService = {
  async criar(data: CriarNotaFiscalRequest): Promise<NotaFiscalDto> {
    const response = await api.post<NotaFiscalDto>("/api/notasfiscais", data)
    return response.data
  },

  async obterPorId(notaFiscalId: string): Promise<NotaFiscalDto> {
    const response = await api.get<NotaFiscalDto>(
      `/api/notasfiscais/${notaFiscalId}`
    )
    return response.data
  },

  async listarPorEmpresa(empresaId: string): Promise<NotaFiscalDto[]> {
    const response = await api.get<NotaFiscalDto[]>(
      `/api/empresas/${empresaId}/notas`
    )
    return response.data
  },
}
