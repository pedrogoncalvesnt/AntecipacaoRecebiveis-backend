import { useState, useEffect } from "react"
import { useSearchParams, useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/formatters"
import type { NotaFiscalDto, EmpresaDto, EfetivacaoAntecipacaoResponse } from "@/types"
import { notaFiscalService } from "@/services/notaFiscalService"
import { empresaService } from "@/services/empresaService"
import { ConfirmarAntecipacaoModal } from "@/components/ConfirmarAntecipacaoModal"
import { ErrorDialog } from "@/components/ErrorDialog"
import { AntecipacaoSucessoBanner } from "@/components/AntecipacaoSucessoBanner"
import { CabecalhoNotasFiscais } from "@/components/page/notasFiscais/CabecalhoNotasFiscais"
import { TituloEAcoesNotasFiscais } from "@/components/page/notasFiscais/TituloEAcoesNotasFiscais"
import { CardsMetricasNotas } from "@/components/page/notasFiscais/CardsMetricasNotas"
import { FiltrosNotasFiscais } from "@/components/page/notasFiscais/FiltrosNotasFiscais"
import { TabelaNotasFiscais } from "@/components/page/notasFiscais/TabelaNotasFiscais"
import { BarraAcoesEmLote } from "@/components/page/notasFiscais/BarraAcoesEmLote"

type StatusFilter = "Todos" | "Pendente" | "No Carrinho" | "Antecipada"

export default function NotasFiscaisPage() {
  const { empresaId } = useParams<{ empresaId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [empresa, setEmpresa] = useState<EmpresaDto | null>(null)
  const [notas, setNotas] = useState<NotaFiscalDto[]>([])
  const [selectedNotas, setSelectedNotas] = useState<string[]>([])
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Todos")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [errorDialogOpen, setErrorDialogOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [antecipacaoSucesso, setAntecipacaoSucesso] = useState<EfetivacaoAntecipacaoResponse | null>(null)

  useEffect(() => {
    if (empresaId) {
      carregarEmpresa()
      carregarNotas()
    } else {
      setError("Empresa não identificada. Acesse pelo dashboard da empresa.")
      setLoading(false)
    }
  }, [empresaId])

  useEffect(() => {
    console.log('searchParams:', searchParams.toString())
    console.log('empresaId:', empresaId)
    
    // Se veio de um cadastro bem-sucedido
    if (searchParams.get("success") === "true" && empresaId) {
      carregarNotas()
    }
    
    // Se veio de uma antecipação bem-sucedida
    if (searchParams.get("antecipacao") === "success") {
      console.log('Detectou parâmetro antecipacao=success')
      // Dados de sucesso serão mostrados do sessionStorage se disponível
      const dadosAntecipacao = sessionStorage.getItem('antecipacaoSucesso')
      console.log('Dados do sessionStorage:', dadosAntecipacao)
      if (dadosAntecipacao) {
        try {
          const dados = JSON.parse(dadosAntecipacao)
          console.log('Dados parseados:', dados)
          setAntecipacaoSucesso(dados)
          sessionStorage.removeItem('antecipacaoSucesso')
        } catch (e) {
          console.error('Erro ao parsear dados de antecipação', e)
        }
      } else {
        console.log('Nenhum dado encontrado no sessionStorage')
      }
    }
  }, [searchParams, empresaId])

  const carregarEmpresa = async () => {
    if (!empresaId) return
    
    try {
      const empresaCarregada = await empresaService.obterPorId(empresaId)
      setEmpresa(empresaCarregada)
    } catch (err) {
      console.error("Erro ao carregar empresa:", err)
    }
  }

  const carregarNotas = async () => {
    if (!empresaId) return
    
    try {
      setLoading(true)
      setError(null)
      const notasCarregadas = await notaFiscalService.listarPorEmpresa(empresaId)
      setNotas(notasCarregadas)
    } catch (err) {
      console.error("Erro ao carregar notas:", err)
      setError("Erro ao carregar notas fiscais. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const getNotaStatus = (nota: NotaFiscalDto): StatusFilter => {
    if (nota.Antecipada) return "Antecipada"
    if (nota.CarrinhoId) return "No Carrinho"
    return "Pendente"
  }

  const notasFiltradas = notas.filter((nota) => {
    if (statusFilter !== "Todos" && getNotaStatus(nota) !== statusFilter) {
      return false
    }
    if (dateFrom && new Date(nota.DataVencimento) < new Date(dateFrom)) {
      return false
    }
    if (dateTo && new Date(nota.DataVencimento) > new Date(dateTo)) {
      return false
    }
    return true
  })

  const pendentes = notas.filter((n) => getNotaStatus(n) === "Pendente")
  const noCarrinho = notas.filter((n) => getNotaStatus(n) === "No Carrinho")
  const antecipadas = notas.filter((n) => getNotaStatus(n) === "Antecipada")
  const valorTotal = notas.reduce((sum, n) => sum + n.Valor, 0)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Selecionar apenas notas pendentes
      const notasPendentes = notasFiltradas.filter(n => getNotaStatus(n) === "Pendente")
      setSelectedNotas(notasPendentes.map((n) => n.Id))
    } else {
      setSelectedNotas([])
    }
  }

  const handleSelectNota = (notaId: string, checked: boolean) => {
    if (checked) {
      setSelectedNotas([...selectedNotas, notaId])
    } else {
      setSelectedNotas(selectedNotas.filter((id) => id !== notaId))
    }
  }

  const handleAdicionarAoCarrinho = async (notaId: string) => {
    if (!empresaId) return
    
    // Validar limite antes de tentar adicionar
    const nota = notas.find(n => n.Id === notaId)
    if (nota && empresa) {
      const limiteUtilizado = antecipadas.reduce((s, n) => s + n.Valor, 0)
      const limiteDisponivel = empresa.Limite - limiteUtilizado
      const totalCarrinho = noCarrinho.reduce((s, n) => s + n.Valor, 0)
      const limiteRestante = limiteDisponivel - totalCarrinho
      
      if (nota.Valor > limiteRestante) {
        setErrorMessage(
          `Limite insuficiente! Valor da nota: ${formatCurrency(nota.Valor)}.
           Limite disponível: ${formatCurrency(limiteRestante)}`
        )
        setErrorDialogOpen(true)
        return
      }
    }
    
    try {
      await empresaService.adicionarNotaCarrinho(empresaId, notaId)
      await carregarNotas()
    } catch (err: any) {
      console.error("Erro ao adicionar ao carrinho:", err)
      const mensagem = err?.response?.data?.message || err?.message || "Erro ao adicionar nota ao carrinho"
      setErrorMessage(mensagem)
      setErrorDialogOpen(true)
    }
  }

  const handleRemoverDoCarrinho = async (notaId: string) => {
    if (!empresaId) return
    
    try {
      await empresaService.removerNotaCarrinho(empresaId, notaId)
      await carregarNotas()
    } catch (err) {
      console.error("Erro ao remover do carrinho:", err)
      alert("Erro ao remover nota do carrinho")
    }
  }

  const limparFiltros = () => {
    setStatusFilter("Todos")
    setDateFrom("")
    setDateTo("")
  }

  const handleAdicionarSelecionadas = async () => {
    if (!empresaId || !empresa) return
    
    // Validar limite antes de adicionar
    const notasParaAdicionar = selectedNotas
      .map(id => notas.find(n => n.Id === id))
      .filter((n): n is NotaFiscalDto => n !== undefined && getNotaStatus(n) === "Pendente")
    
    const valorTotalSelecionadas = notasParaAdicionar.reduce((s, n) => s + n.Valor, 0)
    const limiteUtilizado = antecipadas.reduce((s, n) => s + n.Valor, 0)
    const limiteDisponivel = empresa.Limite - limiteUtilizado
    const totalCarrinho = noCarrinho.reduce((s, n) => s + n.Valor, 0)
    const limiteRestante = limiteDisponivel - totalCarrinho
    
    if (valorTotalSelecionadas > limiteRestante) {
      setErrorMessage(
        `Limite insuficiente! Valor total das notas selecionadas: ${formatCurrency(valorTotalSelecionadas)}. 
         Limite disponível: ${formatCurrency(limiteRestante)}`
      )
      setErrorDialogOpen(true)
      return
    }
    
    try {
      for (const notaId of selectedNotas) {
        const nota = notas.find(n => n.Id === notaId)
        if (nota && getNotaStatus(nota) === "Pendente") {
          await empresaService.adicionarNotaCarrinho(empresaId, notaId)
        }
      }
      setSelectedNotas([])
      await carregarNotas()
    } catch (err: any) {
      console.error("Erro ao adicionar selecionadas:", err)
      const mensagem = err?.response?.data?.message || err?.message || "Erro ao adicionar notas ao carrinho"
      setErrorMessage(mensagem)
      setErrorDialogOpen(true)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <CabecalhoNotasFiscais empresa={empresa} />

      <main className="container mx-auto px-6 py-8">
        {antecipacaoSucesso && (
          <AntecipacaoSucessoBanner
            dados={antecipacaoSucesso}
            variant="detailed"
            onDismiss={() => {
              setAntecipacaoSucesso(null)
              const newParams = new URLSearchParams(searchParams)
              newParams.delete('antecipacao')
              setSearchParams(newParams)
            }}
          />
        )}
        
        <TituloEAcoesNotasFiscais
          empresa={empresa}
          empresaId={empresaId}
          quantidadeCarrinho={noCarrinho.length}
          onVerCarrinho={() => setModalOpen(true)}
        />

        <CardsMetricasNotas
          quantidadePendentes={pendentes.length}
          valorPendentes={pendentes.reduce((s, n) => s + n.Valor, 0)}
          quantidadeCarrinho={noCarrinho.length}
          valorCarrinho={noCarrinho.reduce((s, n) => s + n.Valor, 0)}
          quantidadeAntecipadas={antecipadas.length}
          valorAntecipadas={antecipadas.reduce((s, n) => s + n.Valor, 0)}
          quantidadeTotal={notas.length}
          valorTotal={valorTotal}
        />

        <FiltrosNotasFiscais
          statusFilter={statusFilter}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onStatusChange={setStatusFilter}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
          onAtualizar={carregarNotas}
          onLimpar={limparFiltros}
        />

        {loading && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">Carregando notas fiscais...</p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-red-500 mb-4">{error}</p>
              <Button onClick={carregarNotas}>Tentar Novamente</Button>
            </CardContent>
          </Card>
        )}

        {!loading && !error && (
          <>
            <TabelaNotasFiscais
              notas={notasFiltradas}
              notasSelecionadas={selectedNotas}
              onSelecionarTodas={handleSelectAll}
              onSelecionarNota={handleSelectNota}
              onAdicionarAoCarrinho={handleAdicionarAoCarrinho}
              onRemoverDoCarrinho={handleRemoverDoCarrinho}
              getNotaStatus={getNotaStatus}
            />
            
            <BarraAcoesEmLote
              quantidadeSelecionadas={selectedNotas.length}
              onAdicionarSelecionadas={handleAdicionarSelecionadas}
            />
          </>
        )}
      </main>

      {empresa && (
        <ConfirmarAntecipacaoModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          notas={noCarrinho}
          empresaNome={empresa.Nome}
          limiteDisponivel={empresa.Limite - antecipadas.reduce((s, n) => s + n.Valor, 0)}
          onConfirm={async () => {
            const result = await empresaService.efetivarAntecipacao(empresaId!)
            return result
          }}
          onSuccess={(result) => {
            console.log('onSuccess chamado com resultado:', result)
            sessionStorage.setItem('antecipacaoSucesso', JSON.stringify(result))
            console.log('Dados salvos no sessionStorage')
            setModalOpen(false)
            console.log('Navegando para:', `/empresas/${empresaId}/notas?antecipacao=success`)
            navigate(`/empresas/${empresaId}/notas?antecipacao=success`)
          }}
        />
      )}

      <ErrorDialog
        open={errorDialogOpen}
        onOpenChange={setErrorDialogOpen}
        title="Erro ao Adicionar ao Carrinho"
        message={errorMessage}
      />
    </div>
  )
}
