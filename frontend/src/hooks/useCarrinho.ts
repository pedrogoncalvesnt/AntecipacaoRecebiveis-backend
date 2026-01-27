import { useState, useEffect, useCallback } from 'react'
import { empresaService } from '@/services/empresaService'
import type { NotaFiscalDto, EfetivacaoAntecipacaoResponse } from '@/types'

export function useCarrinho(empresaId: string | undefined) {
  const [carrinho, setCarrinho] = useState<NotaFiscalDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadCarrinho = useCallback(async () => {
    if (!empresaId) return

    try {
      setLoading(true)
      setError(null)
      const data = await empresaService.listarCarrinho(empresaId)
      setCarrinho(data)
    } catch (err) {
      console.error("Erro ao carregar carrinho:", err)
      setError(err instanceof Error ? err.message : "Erro ao carregar carrinho")
    } finally {
      setLoading(false)
    }
  }, [empresaId])

  const adicionarNota = useCallback(async (notaId: string) => {
    if (!empresaId) return

    try {
      setLoading(true)
      setError(null)
      await empresaService.adicionarNotaCarrinho(empresaId, notaId)
      await loadCarrinho() // Recarregar carrinho
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Erro ao adicionar nota ao carrinho"
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [empresaId, loadCarrinho])

  const removerNota = useCallback(async (notaId: string) => {
    if (!empresaId) return

    try {
      setLoading(true)
      setError(null)
      await empresaService.removerNotaCarrinho(empresaId, notaId)
      await loadCarrinho() // Recarregar carrinho
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Erro ao remover nota do carrinho"
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [empresaId, loadCarrinho])

  const efetivarAntecipacao = useCallback(async (): Promise<EfetivacaoAntecipacaoResponse> => {
    if (!empresaId) {
      throw new Error("ID da empresa não fornecido")
    }

    try {
      setLoading(true)
      setError(null)
      const resultado = await empresaService.efetivarAntecipacao(empresaId)
      await loadCarrinho() // Limpar carrinho após efetivação
      return resultado
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Erro ao efetivar antecipação"
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [empresaId, loadCarrinho])

  useEffect(() => {
    loadCarrinho()
  }, [loadCarrinho])

  return { 
    carrinho, 
    loading, 
    error, 
    refetch: loadCarrinho,
    adicionarNota,
    removerNota,
    efetivarAntecipacao
  }
}
