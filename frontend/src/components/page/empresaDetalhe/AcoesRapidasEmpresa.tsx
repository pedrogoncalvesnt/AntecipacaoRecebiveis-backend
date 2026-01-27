import { Link } from "react-router-dom"
import { Plus, ShoppingCart, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AcoesRapidasEmpresaProps {
  empresaId: string
  quantidadeCarrinho: number
  onVerCarrinho: () => void
}

export function AcoesRapidasEmpresa({
  empresaId,
  quantidadeCarrinho,
  onVerCarrinho
}: AcoesRapidasEmpresaProps) {
  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Ações Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to={`/empresas/${empresaId}/notas/nova`} className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-primary">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Plus className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-1">Nova Nota Fiscal</h3>
                <p className="text-sm text-muted-foreground">Cadastrar nova NF para antecipação</p>
              </CardContent>
            </Card>
          </Link>

          <button 
            onClick={onVerCarrinho}
            className="w-full text-left"
          >
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-primary">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <ShoppingCart className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-1">Ver Carrinho</h3>
                <p className="text-sm text-muted-foreground">
                  {quantidadeCarrinho} {quantidadeCarrinho === 1 ? 'nota' : 'notas'} aguardando confirmação
                </p>
              </CardContent>
            </Card>
          </button>

          <Link to={`/empresas/${empresaId}/notas`} className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-primary">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold mb-1">Minhas Notas</h3>
                <p className="text-sm text-muted-foreground">Gerenciar todas as notas fiscais</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
