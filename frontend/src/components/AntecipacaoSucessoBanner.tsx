import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, X, TrendingUp, FileText } from "lucide-react"
import { formatCurrency } from "@/lib/formatters"
import type { EfetivacaoAntecipacaoResponse } from "@/types"

interface AntecipacaoSucessoBannerProps {
  dados: EfetivacaoAntecipacaoResponse
  onDismiss: () => void
  variant?: "compact" | "detailed"
}

export function AntecipacaoSucessoBanner({
  dados,
  onDismiss,
  variant = "compact",
}: AntecipacaoSucessoBannerProps) {
  if (variant === "compact") {
    return (
      <Alert className="mb-6 bg-green-50 border-green-200">
        <CheckCircle2 className="h-5 w-5 text-green-600" />
        <AlertTitle className="text-green-800 font-semibold flex items-center justify-between">
          Antecipação Realizada com Sucesso!
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="h-6 w-6 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </AlertTitle>
        <AlertDescription className="text-green-700 mt-2">
          {dados.NotasFiscais?.length || 0} nota(s) fiscal(is) antecipada(s).
          Valor líquido creditado: <strong>{formatCurrency(dados.TotalLiquido || 0)}</strong>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="mb-6 border-green-200 bg-green-50">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-green-800">
                Antecipação Realizada com Sucesso!
              </h3>
              <p className="text-sm text-green-700">
                Os valores já estão disponíveis para saque
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDismiss}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-white rounded-lg p-4 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <p className="text-sm text-green-700 font-medium">Total Líquido</p>
            </div>
            <p className="text-2xl font-bold text-green-800">
              {formatCurrency(dados.TotalLiquido || 0)}
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-green-600" />
              <p className="text-sm text-green-700 font-medium">Total Bruto</p>
            </div>
            <p className="text-2xl font-bold text-green-800">
              {formatCurrency(dados.TotalBruto || 0)}
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <p className="text-sm text-green-700 font-medium">Notas Antecipadas</p>
            </div>
            <p className="text-2xl font-bold text-green-800">
              {dados.NotasFiscais?.length || 0}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-700 font-medium mb-2">Notas Processadas</p>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {dados.NotasFiscais?.map((nota, index) => (
              <div
                key={index}
                className="flex items-center justify-between text-sm py-1"
              >
                <span className="text-green-800">{nota.Numero}</span>
                <span className="font-semibold text-green-700">
                  {formatCurrency(nota.ValorLiquido)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
