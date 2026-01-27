import { useState, useEffect } from "react"
import { useParams, Link, useSearchParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ConfirmarAntecipacaoModal } from "@/components/ConfirmarAntecipacaoModal"
import { ErrorDialog } from "@/components/ErrorDialog"
import { AntecipacaoSucessoBanner } from "@/components/AntecipacaoSucessoBanner"
import { empresaService } from "@/services/empresaService"
import { notaFiscalService } from "@/services/notaFiscalService"
import { formatCurrency } from "@/lib/formatters"
import type { EmpresaDto, NotaFiscalDto, EfetivacaoAntecipacaoResponse } from "@/types"
import { CabecalhoEmpresaDetalhe } from "@/components/page/empresaDetalhe/CabecalhoEmpresaDetalhe"
import { ResumoEmpresa } from "@/components/page/empresaDetalhe/ResumoEmpresa"
import { CardsMetricasEmpresa } from "@/components/page/empresaDetalhe/CardsMetricasEmpresa"
import { AcoesRapidasEmpresa } from "@/components/page/empresaDetalhe/AcoesRapidasEmpresa"
import { CarrinhoCompacto } from "@/components/page/empresaDetalhe/CarrinhoCompacto"
import { TabelaNotasPendentesResumo } from "@/components/page/empresaDetalhe/TabelaNotasPendentesResumo"

export default function EmpresaDetalhePage() {
  const { empresaId } = useParams<{ empresaId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [empresa, setEmpresa] = useState<EmpresaDto | null>(null)
  const [notas, setNotas] = useState<NotaFiscalDto[]>([])
  const [carrinho, setCarrinho] = useState<NotaFiscalDto[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [errorDialogOpen, setErrorDialogOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [antecipacaoSucesso, setAntecipacaoSucesso] = useState<EfetivacaoAntecipacaoResponse | null>(null)

  useEffect(() => {
    if (empresaId) {
      loadEmpresa()
      loadNotas()
      loadCarrinho()
    }
  }, [empresaId])

  useEffect(() => {
    console.log('searchParams:', searchParams.toString())
    // Se veio de uma antecipação bem-sucedida
    if (searchParams.get("antecipacao") === "success") {
      console.log('Detectou parâmetro antecipacao=success')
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
  }, [searchParams])

  const loadEmpresa = async () => {
    try {
      setLoading(true)
      const data = await empresaService.obterPorId(empresaId!)
      setEmpresa(data)
    } catch (error) {
      console.error("Erro ao carregar empresa:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadNotas = async () => {
    try {
      const data = await notaFiscalService.listarPorEmpresa(empresaId!)
      setNotas(data)
    } catch (error) {
      console.error("Erro ao carregar notas:", error)
    }
  }

  const loadCarrinho = async () => {
    try {
      const data = await empresaService.listarCarrinho(empresaId!)
      setCarrinho(data)
    } catch (error) {
      console.error("Erro ao carregar carrinho:", error)
    }
  }

  const handleAdicionarAoCarrinho = async (notaId: string) => {
    const nota = notas.find(n => n.Id === notaId)
    if (nota && empresa) {
      const notasAntecipadas = notas.filter(n => n.Antecipada)
      const limiteUtilizado = notasAntecipadas.reduce((s, n) => s + n.Valor, 0)
      const limiteDisponivel = empresa.Limite - limiteUtilizado
      const totalCarrinho = carrinho.reduce((s, n) => s + n.Valor, 0)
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
      await empresaService.adicionarNotaCarrinho(empresaId!, notaId)
      await loadNotas()
      await loadCarrinho()
    } catch (err: any) {
      console.error("Erro ao adicionar ao carrinho:", err)
      const mensagem = err?.response?.data?.message || err?.message || "Erro ao adicionar nota ao carrinho"
      setErrorMessage(mensagem)
      setErrorDialogOpen(true)
    }
  }

  const handleRemoverDoCarrinho = async (notaId: string) => {
    try {
      await empresaService.removerNotaCarrinho(empresaId!, notaId)
      await loadNotas()
      await loadCarrinho()
    } catch (error) {
      console.error("Erro ao remover do carrinho:", error)
    }
  }

  const handleEfetivarAntecipacao = async () => {
    const result = await empresaService.efetivarAntecipacao(empresaId!)
    await loadNotas()
    await loadCarrinho()
    return result
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Carregando empresa...</p>
      </div>
    )
  }

  if (!empresa) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Empresa não encontrada</h2>
          <Link to="/">
            <Button>Voltar para listagem</Button>
          </Link>
        </div>
      </div>
    )
  }

  const totalCarrinho = carrinho.reduce((sum, nota) => sum + nota.Valor, 0)
  const totalAntecipado = notas.filter(n => n.Antecipada).reduce((sum, n) => sum + n.Valor, 0)
  const notasPendentes = notas.filter(n => !n.Antecipada && !n.CarrinhoId)
  const limiteUsado = totalAntecipado
  const limiteDisponivel = empresa.Limite - limiteUsado

  return (
    <div className="min-h-screen bg-background">
      <CabecalhoEmpresaDetalhe
        quantidadeCarrinho={carrinho.length}
        onVerCarrinho={() => setModalOpen(true)}
      />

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
        
        <ResumoEmpresa empresa={empresa} limiteUsado={limiteUsado} />

        <CardsMetricasEmpresa
          totalAntecipado={totalAntecipado}
          quantidadePendentes={notasPendentes.length}
          limiteDisponivel={limiteDisponivel}
          quantidadeCarrinho={carrinho.length}
        />

        <AcoesRapidasEmpresa
          empresaId={empresaId!}
          quantidadeCarrinho={carrinho.length}
          onVerCarrinho={() => setModalOpen(true)}
        />

        <CarrinhoCompacto
          carrinho={carrinho}
          totalCarrinho={totalCarrinho}
          onEfetivar={() => setModalOpen(true)}
          onRemoverNota={handleRemoverDoCarrinho}
        />

        <TabelaNotasPendentesResumo
          notas={notasPendentes}
          empresaId={empresaId!}
          onAdicionarAoCarrinho={handleAdicionarAoCarrinho}
        />
      </main>

      <ConfirmarAntecipacaoModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        notas={carrinho}
        empresaNome={empresa.Nome}
        limiteDisponivel={limiteDisponivel}
        onConfirm={handleEfetivarAntecipacao}
        onSuccess={(result) => {
          console.log('onSuccess chamado com resultado:', result)
          sessionStorage.setItem('antecipacaoSucesso', JSON.stringify(result))
          console.log('Dados salvos no sessionStorage')
          setModalOpen(false)
          console.log('Navegando para:', `/empresas/${empresaId}?antecipacao=success`)
          navigate(`/empresas/${empresaId}?antecipacao=success`)
        }}
      />

      <ErrorDialog
        open={errorDialogOpen}
        onOpenChange={setErrorDialogOpen}
        title="Erro ao Adicionar ao Carrinho"
        message={errorMessage}
      />
    </div>
  )
}
