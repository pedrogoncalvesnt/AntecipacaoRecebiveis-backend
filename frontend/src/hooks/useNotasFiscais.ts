import { useState, useEffect, useCallback } from 'react'
import { notaFiscalService } from '@/services/notaFiscalService'
import type { NotaFiscalDto } from '@/types'

export function useNotasFiscais(empresaId: string | undefined) {
  const [notas, setNotas] = useState<NotaFiscalDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadNotas = useCallback(async () => {
    if (!empresaId) return

    try {
      setLoading(true)
      setError(null)
      const data = await notaFiscalService.listarPorEmpresa(empresaId)
      setNotas(data)
    } catch (err) {
      console.error("Erro ao carregar notas:", err)
      setError(err instanceof Error ? err.message : "Erro ao carregar notas fiscais")
    } finally {
      setLoading(false)
    }
  }, [empresaId])

  const criarNota = useCallback(async (data: Parameters<typeof notaFiscalService.criar>[0]) => {
    try {
      setLoading(true)
      setError(null)
      const novaNota = await notaFiscalService.criar(data)
      await loadNotas() // Recarregar lista
      return novaNota
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Erro ao criar nota fiscal"
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadNotas])

  useEffect(() => {
    loadNotas()
  }, [loadNotas])

  return { 
    notas, 
    loading, 
    error, 
    refetch: loadNotas,
    criarNota
  }
}
