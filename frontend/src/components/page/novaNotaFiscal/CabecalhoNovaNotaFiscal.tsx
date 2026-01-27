import { Link } from "react-router-dom"
import { ArrowLeft, FileText } from "lucide-react"

interface CabecalhoNovaNotaFiscalProps {
  empresaIdParam?: string
}

export function CabecalhoNovaNotaFiscal({ empresaIdParam }: CabecalhoNovaNotaFiscalProps) {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to={empresaIdParam ? `/empresas/${empresaIdParam}` : "/notas"}
            className="inline-flex items-center gap-2 text-sm hover:text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-lg font-semibold">Cadastrar Nova Nota Fiscal</h1>
            <p className="text-xs text-muted-foreground">
              Dashboard &gt; Notas Fiscais &gt; Nova Nota Fiscal
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
