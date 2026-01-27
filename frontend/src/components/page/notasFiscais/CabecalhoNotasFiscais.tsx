import { Link } from "react-router-dom"
import { ShoppingCart } from "lucide-react"
import type { EmpresaDto } from "@/types"

interface CabecalhoNotasFiscaisProps {
  empresa: EmpresaDto | null
}

export function CabecalhoNotasFiscais({ empresa }: CabecalhoNotasFiscaisProps) {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Sistema de Antecipação</h1>
            {empresa && (
              <p className="text-xs text-muted-foreground">{empresa.Nome}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary">
            ← Voltar para Empresas
          </Link>
          <span className="text-sm text-muted-foreground">Pedro Gonçalves</span>
        </div>
      </div>
    </header>
  )
}
