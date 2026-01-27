import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/formatters"

interface CardsMetricasNotasProps {
  quantidadePendentes: number
  valorPendentes: number
  quantidadeCarrinho: number
  valorCarrinho: number
  quantidadeAntecipadas: number
  valorAntecipadas: number
  quantidadeTotal: number
  valorTotal: number
}

export function CardsMetricasNotas({
  quantidadePendentes,
  valorPendentes,
  quantidadeCarrinho,
  valorCarrinho,
  quantidadeAntecipadas,
  valorAntecipadas,
  quantidadeTotal,
  valorTotal
}: CardsMetricasNotasProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Pendentes</p>
              <h3 className="text-3xl font-bold">{quantidadePendentes}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(valorPendentes)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📄</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">No Carrinho</p>
              <h3 className="text-3xl font-bold">{quantidadeCarrinho}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(valorCarrinho)}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">🛒</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Antecipadas</p>
              <h3 className="text-3xl font-bold">{quantidadeAntecipadas}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(valorAntecipadas)}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Valor Total</p>
              <h3 className="text-3xl font-bold">{formatCurrency(valorTotal)}</h3>
              <p className="text-xs text-muted-foreground mt-1">{quantidadeTotal} notas fiscais</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
