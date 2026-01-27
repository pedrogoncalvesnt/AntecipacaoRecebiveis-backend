import { RamoAtividade } from "@/types"

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

/**
 * Formata um CNPJ (XX.XXX.XXX/XXXX-XX)
 */
export function formatCNPJ(cnpj: string): string {
  const cleaned = cnpj.replace(/\D/g, "")
  return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
}

/**
 * Remove formatação do CNPJ
 */
export function cleanCNPJ(cnpj: string): string {
  return cnpj.replace(/\D/g, "")
}

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  return new Intl.DateTimeFormat("pt-BR").format(date)
}

/**
 * Calcula o limite baseado no faturamento e ramo
 * Lógica do backend replicada para preview no frontend
 */
export function calcularLimite(faturamento: number, ramo: RamoAtividade): number {
  if (faturamento < 10000) return 0

  if (faturamento <= 50000) {
    return faturamento / 2
  }

  if (faturamento <= 100000) {
    return ramo === RamoAtividade.Servicos 
      ? faturamento * 0.55 
      : faturamento * 0.60
  }

  // faturamento > 100k
  return ramo === RamoAtividade.Servicos 
    ? faturamento * 0.60 
    : faturamento * 0.65
}

export function calcularValorLiquido(valorBruto: number, dataVencimento: string): number {
  const hoje = new Date()
  const vencimento = new Date(dataVencimento)
  const diffTime = vencimento.getTime() - hoje.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const meses = diffDays / 30
  
  const taxaMensal = 0.0465
  const valorLiquido = valorBruto / Math.pow(1 + taxaMensal, meses)
  
  return Math.round(valorLiquido * 100) / 100
}


export function getRamoLabel(ramo: RamoAtividade): string {
  return ramo === RamoAtividade.Servicos ? "Serviços" : "Produtos"
}
