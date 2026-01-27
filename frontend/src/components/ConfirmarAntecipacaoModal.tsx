import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { formatCurrency } from "@/lib/formatters"
import type { NotaFiscalDto, EfetivacaoAntecipacaoResponse } from "@/types"

interface ConfirmarAntecipacaoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  notas: NotaFiscalDto[]
  empresaNome: string
  limiteDisponivel: number
  onConfirm: () => Promise<EfetivacaoAntecipacaoResponse>
  onSuccess?: (result: EfetivacaoAntecipacaoResponse) => void
}

export function ConfirmarAntecipacaoModal({
  open,
  onOpenChange,
  notas,
  empresaNome,
  limiteDisponivel,
  onConfirm,
  onSuccess,
}: ConfirmarAntecipacaoModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<EfetivacaoAntecipacaoResponse | null>(null)

  const totalBruto = notas.reduce((sum, nota) => sum + nota.Valor, 0)
  // Simulação do cálculo líquido (4.65% ao mês)
  const totalLiquido = totalBruto * 0.91 // Aproximação

  const handleConfirm = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await onConfirm()
      console.log('Resultado da API:', result)
      console.log('TotalBruto:', result.TotalBruto)
      console.log('TotalLiquido:', result.TotalLiquido)
      console.log('NotasFiscais:', result.NotasFiscais)
      setSuccess(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao efetivar antecipação")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    const hadSuccess = success !== null
    if (success && onSuccess) {
      onSuccess(success)
    }
    setError(null)
    setSuccess(null)
    // Só chama onOpenChange se não houve sucesso (para evitar dupla chamada)
    if (!hadSuccess) {
      onOpenChange(false)
    }
  }

  if (success) {
    const limiteRestante = (success.Limite || 0) - (success.TotalBruto || 0)
    
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <DialogTitle className="text-2xl">Antecipação Realizada com Sucesso!</DialogTitle>
                <DialogDescription>
                  A antecipação foi processada e os valores estão disponíveis
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Coluna da esquerda - Informações principais */}
            <div className="md:col-span-2 space-y-4">
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold mb-3">
                  Notas Antecipadas ({success.NotasFiscais?.length || 0})
                </h4>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {success.NotasFiscais?.map((nota, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg text-sm"
                    >
                      <div>
                        <p className="font-medium">{nota.Numero}</p>
                        <p className="text-xs text-muted-foreground">
                          Bruto: {formatCurrency(nota.ValorBruto)}
                        </p>
                      </div>
                      <p className="font-semibold text-green-600">
                        {formatCurrency(nota.ValorLiquido)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <Alert variant="success">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  O valor líquido de <strong>{formatCurrency(success.TotalLiquido || 0)}</strong> já está
                  disponível para saque.
                </AlertDescription>
              </Alert>
            </div>

            {/* Coluna da direita - Resumo */}
            <div className="space-y-4">
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <p className="text-sm text-green-700 mb-1">Valor Líquido</p>
                <p className="text-3xl font-bold text-green-600">
                  {formatCurrency(success.TotalLiquido || 0)}
                </p>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Valor Bruto</p>
                <p className="text-2xl font-bold">{formatCurrency(success.TotalBruto || 0)}</p>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-semibold mb-3 text-sm">Limite de Antecipação</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Limite Total</p>
                    <p className="font-semibold">{formatCurrency(success.Limite || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Utilizado Agora</p>
                    <p className="font-semibold text-orange-600">
                      {formatCurrency(success.TotalBruto || 0)}
                    </p>
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">Disponível</p>
                    <p className="font-bold text-lg text-green-600">
                      {formatCurrency(limiteRestante)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <p className="text-xs text-muted-foreground mb-1">CNPJ</p>
                <p className="font-medium text-sm">{success.Cnpj || 'N/A'}</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleClose} size="lg" className="w-full">
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Confirmar Antecipação</DialogTitle>
          <DialogDescription>
            Revise os detalhes antes de efetivar a antecipação das notas fiscais
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Empresa</p>
            <p className="text-lg font-semibold">{empresaNome}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Limite Disponível: <span className="font-medium">{formatCurrency(limiteDisponivel)}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Valor Total Bruto</p>
              <p className="text-2xl font-bold">{formatCurrency(totalBruto)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {notas.length} nota(s) fiscal(is)
              </p>
            </div>
            <div className="p-4 border border-green-500 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700 mb-1">Valor Total Líquido</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(totalLiquido)}
              </p>
              <p className="text-xs text-green-600 mt-1">
                Taxa: {formatCurrency(totalBruto - totalLiquido)} (4,65% a.m.)
              </p>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-3">Notas a serem antecipadas</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {notas.map((nota) => (
                <div
                  key={nota.Id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  <div>
                    <p className="font-medium">{nota.Numero}</p>
                    <p className="text-xs text-muted-foreground">
                      Vencimento: {new Date(nota.DataVencimento).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <p className="font-semibold">{formatCurrency(nota.Valor)}</p>
                </div>
              ))}
            </div>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Após confirmar, o valor líquido será creditado e as notas serão marcadas como
              antecipadas. Esta ação não pode ser desfeita.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={loading} size="lg">
            {loading ? "Processando..." : "Confirmar Antecipação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
