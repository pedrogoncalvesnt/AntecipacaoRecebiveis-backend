import { useState, useEffect, useCallback } from 'react'
import { empresaService } from '@/services/empresaService'
import type { EmpresaDto } from '@/types'

export function useEmpresa(empresaId: string | undefined) {
  const [empresa, setEmpresa] = useState<EmpresaDto | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadEmpresa = useCallback(async () => {
    if (!empresaId) return

    try {
      setLoading(true)
      setError(null)
      const data = await empresaService.obterPorId(empresaId)
      setEmpresa(data)
    } catch (err) {
      console.error("Erro ao carregar empresa:", err)
      setError(err instanceof Error ? err.message : "Erro ao carregar empresa")
    } finally {
      setLoading(false)
    }
  }, [empresaId])

  useEffect(() => {
    loadEmpresa()
  }, [loadEmpresa])

  return { 
    empresa, 
    loading, 
    error, 
    refetch: loadEmpresa
  }
}
