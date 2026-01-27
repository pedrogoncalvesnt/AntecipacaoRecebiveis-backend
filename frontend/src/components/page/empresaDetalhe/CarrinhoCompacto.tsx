import { ShoppingCart, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency, formatDate } from "@/lib/formatters"
import type { NotaFiscalDto } from "@/types"

interface CarrinhoCompactoProps {
  carrinho: NotaFiscalDto[]
  totalCarrinho: number
  onEfetivar: () => void
  onRemoverNota: (notaId: string) => void
}

export function CarrinhoCompacto({
  carrinho,
  totalCarrinho,
  onEfetivar,
  onRemoverNota
}: CarrinhoCompactoProps) {
  if (carrinho.length === 0) {
    return null
  }

  return (
    <Card className="mb-8 border-purple-200 bg-purple-50/50">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">
                {carrinho.length} {carrinho.length === 1 ? 'nota' : 'notas'} no carrinho
              </h3>
              <p className="text-sm text-muted-foreground">
                Total: {formatCurrency(totalCarrinho)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Valor Líquido (est.)</p>
              <p className="text-xl font-bold text-green-600">
                {formatCurrency(totalCarrinho * 0.91)}
              </p>
            </div>
            <Button 
              size="lg" 
              onClick={onEfetivar} 
              className="gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Efetivar Antecipação
            </Button>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-purple-200">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {carrinho.map((nota) => (
              <div 
                key={nota.Id} 
                className="flex-shrink-0 bg-white rounded-lg border border-purple-200 p-3 min-w-[200px]"
              >
                <div className="flex items-start justify-between mb-1">
                  <span className="text-sm font-medium">{nota.Numero}</span>
                  <button
                    onClick={() => onRemoverNota(nota.Id)}
                    className="text-muted-foreground hover:text-red-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-lg font-bold text-purple-600">{formatCurrency(nota.Valor)}</p>
                <p className="text-xs text-muted-foreground">{formatDate(nota.DataVencimento)}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
