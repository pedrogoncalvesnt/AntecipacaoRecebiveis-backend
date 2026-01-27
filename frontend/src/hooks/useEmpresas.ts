import { useState, useEffect, useCallback } from 'react'
import { empresaService } from '@/services/empresaService'
import { notaFiscalService } from '@/services/notaFiscalService'
import type { EmpresaDto, EmpresaComEstatisticas } from '@/types'

export function useEmpresas() {
  const [empresas, setEmpresas] = useState<EmpresaComEstatisticas[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadEmpresas = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await empresaService.listar()
      
      const empresasComStats: EmpresaComEstatisticas[] = await Promise.all(
        data.map(async (emp) => {
          try {
            const notas = await notaFiscalService.listarPorEmpresa(emp.Id)
            
            const notasAntecipadas = notas.filter(n => n.Antecipada)
            const notasPendentes = notas.filter(n => !n.Antecipada) 
            
            const valorAntecipado = notasAntecipadas.reduce((sum, n) => sum + n.Valor, 0)
            const valorPendente = notasPendentes.reduce((sum, n) => sum + n.Valor, 0)
            const limiteUsado = valorAntecipado 
            const valorDisponivel = emp.Limite - limiteUsado
            
            return {
              ...emp,
              limiteUsado,
              valorAntecipado,
              valorPendente,
              valorDisponivel,
            }
          } catch (error) {
            console.error(`Erro ao carregar notas da empresa ${emp.Nome}:`, error)
            return {
              ...emp,
              limiteUsado: 0,
              valorAntecipado: 0,
              valorPendente: 0,
              valorDisponivel: emp.Limite,
            }
          }
        })
      )
      
      setEmpresas(empresasComStats)
    } catch (err) {
      console.error("Erro ao carregar empresas:", err)
      setError(err instanceof Error ? err.message : "Erro ao carregar empresas")
    } finally {
      setLoading(false)
    }
  }, [])

  const criarEmpresa = useCallback(async (data: Parameters<typeof empresaService.criar>[0]) => {
    try {
      setLoading(true)
      setError(null)
      const novaEmpresa = await empresaService.criar(data)
      await loadEmpresas() // Recarregar lista
      return novaEmpresa
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Erro ao criar empresa"
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadEmpresas])

  useEffect(() => {
    loadEmpresas()
  }, [loadEmpresas])

  return { 
    empresas, 
    loading, 
    error, 
    refetch: loadEmpresas,
    criarEmpresa
  }
}

export function useEmpresasSimples() {
  const [empresas, setEmpresas] = useState<EmpresaDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadEmpresas = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await empresaService.listar()
      setEmpresas(data)
    } catch (err) {
      console.error("Erro ao carregar empresas:", err)
      setError(err instanceof Error ? err.message : "Erro ao carregar empresas")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEmpresas()
  }, [loadEmpresas])

  return { 
    empresas, 
    loading, 
    error, 
    refetch: loadEmpresas
  }
}
