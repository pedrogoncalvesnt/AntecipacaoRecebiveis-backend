import { DollarSign, FileText, CheckCircle2, ShoppingCart } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/formatters"

interface CardsMetricasEmpresaProps {
  totalAntecipado: number
  quantidadePendentes: number
  limiteDisponivel: number
  quantidadeCarrinho: number
}

export function CardsMetricasEmpresa({
  totalAntecipado,
  quantidadePendentes,
  limiteDisponivel,
  quantidadeCarrinho
}: CardsMetricasEmpresaProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Antecipado</p>
              <h3 className="text-2xl font-bold text-green-600">{formatCurrency(totalAntecipado)}</h3>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Notas Pendentes</p>
              <h3 className="text-2xl font-bold">{quantidadePendentes}</h3>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Limite Livre</p>
              <h3 className="text-2xl font-bold text-blue-600">{formatCurrency(limiteDisponivel)}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">No Carrinho</p>
              <h3 className="text-2xl font-bold text-purple-600">{quantidadeCarrinho}</h3>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
