export enum RamoAtividade {
  Servicos = "Servicos",
  Produtos = "Produtos"
}

export interface EmpresaDto {
  Id: string
  Cnpj: string
  Nome: string
  FaturamentoMensal: number
  Ramo: RamoAtividade
  Limite: number
}

export interface NotaFiscalDto {
  Id: string
  EmpresaId: string
  Numero: string | null
  Valor: number
  DataVencimento: string
  CarrinhoId: string | null
  Antecipada: boolean
}

export interface NotaFiscalAntecipadaItem {
  Numero: string | null
  ValorBruto: number
  ValorLiquido: number
}

export interface EfetivacaoAntecipacaoResponse {
  Cnpj: string
  Limite: number
  NotasFiscais: NotaFiscalAntecipadaItem[]
  TotalLiquido: number
  TotalBruto: number
}

export interface CriarEmpresaRequest {
  Cnpj: string
  Nome: string
  FaturamentoMensal: number
  Ramo: RamoAtividade
}

export interface CriarNotaFiscalRequest {
  EmpresaId: string
  Numero: string | null
  Valor: number
  DataVencimento: string
}

export interface ApiErrorResponse {
  success: boolean
  message: string
  errors?: string[]
}

export interface EmpresaComEstatisticas extends EmpresaDto {
  limiteUsado: number
  valorAntecipado: number
  valorPendente: number
  valorDisponivel: number
}
