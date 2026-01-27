import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/formatters"
import type { NotaFiscalDto } from "@/types"

interface ResumoLimiteAntecipacaoEmpresaProps {
  limiteTotal: number
  notasAntecipadas: NotaFiscalDto[]
}

export function ResumoLimiteAntecipacaoEmpresa({
  limiteTotal,
  notasAntecipadas
}: ResumoLimiteAntecipacaoEmpresaProps) {
  const limiteUtilizado = notasAntecipadas.reduce((sum, n) => sum + n.Valor, 0)
  const limiteDisponivel = limiteTotal - limiteUtilizado
  const percentualUtilizado = limiteTotal > 0 ? (limiteUtilizado / limiteTotal) * 100 : 0

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold mb-4">Limite de Antecipação</h3>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground">Limite Total:</p>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(limiteTotal)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Já Utilizado:</p>
            <p className="text-lg font-semibold text-orange-600">
              {formatCurrency(limiteUtilizado)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Disponível:</p>
            <p className="text-lg font-semibold text-green-600">
              {formatCurrency(limiteDisponivel)}
            </p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
            <div 
              className="bg-primary h-2 rounded-full transition-all" 
              style={{ width: `${Math.min(percentualUtilizado, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-muted-foreground">
            {percentualUtilizado.toFixed(0)}% do limite utilizado
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
