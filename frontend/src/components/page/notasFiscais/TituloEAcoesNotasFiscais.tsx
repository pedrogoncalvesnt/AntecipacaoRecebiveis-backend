import { Link } from "react-router-dom"
import { Plus, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { EmpresaDto } from "@/types"

interface TituloEAcoesNotasFiscaisProps {
  empresa: EmpresaDto | null
  empresaId: string | undefined
  quantidadeCarrinho: number
  onVerCarrinho: () => void
}

export function TituloEAcoesNotasFiscais({
  empresa,
  empresaId,
  quantidadeCarrinho,
  onVerCarrinho
}: TituloEAcoesNotasFiscaisProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        {empresa ? (
          <div className="mb-3">
            <Badge variant="outline" className="text-base px-3 py-1">
              {empresa.Nome}
            </Badge>
          </div>
        ) : (
          <div className="mb-3 text-sm text-muted-foreground">
            Carregando empresa...
          </div>
        )}
        <h2 className="text-3xl font-bold">Notas Fiscais</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gerencie todas as suas notas fiscais para antecipação
        </p>
      </div>
      <div className="flex gap-3">
        <Button 
          variant="outline" 
          size="lg" 
          className="gap-2"
          onClick={onVerCarrinho}
        >
          <ShoppingCart className="w-4 h-4" />
          Ver Carrinho ({quantidadeCarrinho})
        </Button>
        <Link to={empresaId ? `/empresas/${empresaId}/notas/nova` : "/notas/nova"}>
          <Button size="lg" className="gap-2">
            <Plus className="w-4 h-4" />
            Nova Nota Fiscal
          </Button>
        </Link>
      </div>
    </div>
  )
}
