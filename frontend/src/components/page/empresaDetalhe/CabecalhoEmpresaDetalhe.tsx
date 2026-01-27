import { Link } from "react-router-dom"
import { ArrowLeft, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface CabecalhoEmpresaDetalheProps {
  quantidadeCarrinho: number
  onVerCarrinho: () => void
}

export function CabecalhoEmpresaDetalhe({
  quantidadeCarrinho,
  onVerCarrinho
}: CabecalhoEmpresaDetalheProps) {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-sm hover:text-primary">
          <ArrowLeft className="w-4 h-4" />
          Voltar para Empresas
        </Link>
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            className="gap-2 relative"
            onClick={onVerCarrinho}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Carrinho</span>
            {quantidadeCarrinho > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
              >
                {quantidadeCarrinho}
              </Badge>
            )}
          </Button>
          <span className="text-sm text-muted-foreground">Pedro Gonçalves</span>
        </div>
      </div>
    </header>
  )
}
