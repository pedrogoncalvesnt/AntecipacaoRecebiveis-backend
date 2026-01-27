import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatCNPJ, getRamoLabel } from "@/lib/formatters"
import type { EmpresaDto } from "@/types"

interface ResumoEmpresaProps {
  empresa: EmpresaDto
  limiteUsado: number
}

export function ResumoEmpresa({ empresa, limiteUsado }: ResumoEmpresaProps) {
  const percentualUtilizado = Math.round((limiteUsado / empresa.Limite) * 100)
  
  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">{empresa.Nome}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>CNPJ: {formatCNPJ(empresa.Cnpj)}</span>
              <Badge variant="secondary">{getRamoLabel(empresa.Ramo)}</Badge>
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Limite de Crédito</span>
            <span className="text-sm text-muted-foreground">
              {formatCurrency(limiteUsado)} / {formatCurrency(empresa.Limite)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{
                width: `${Math.min(percentualUtilizado, 100)}%`,
              }}
            ></div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {percentualUtilizado}% do limite utilizado
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
