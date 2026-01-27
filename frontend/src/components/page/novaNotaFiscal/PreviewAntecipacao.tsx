import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatCurrency } from "@/lib/formatters"

interface PreviewAntecipacaoProps {
  valor: number
  dataVencimento: string
  valorLiquido: number | null
}

export function PreviewAntecipacao({
  valor,
  dataVencimento,
  valorLiquido
}: PreviewAntecipacaoProps) {
  if (!valor || !dataVencimento) {
    return null
  }

  const taxaAntecipacao = 4.65
  const prazoEmDias = Math.ceil(
    (new Date(dataVencimento).getTime() - new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  )

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <span className="text-green-600 text-sm">💰</span>
          </div>
          <h3 className="font-semibold">Preview da Antecipação</h3>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Valor Bruto</p>
            <p className="text-2xl font-bold">{formatCurrency(valor)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Valor Líquido</p>
            <p className="text-2xl font-bold text-green-600">
              {valorLiquido ? formatCurrency(valorLiquido) : "R$ 0,00"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Taxa ({taxaAntecipacao}% a.m.)</p>
            <p className="text-lg font-semibold">
              {formatCurrency(valor - (valorLiquido || 0))}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Prazo: {prazoEmDias} dias ({(prazoEmDias / 30).toFixed(1)} meses)
            </p>
          </div>
        </div>

        <Alert className="mt-4">
          <AlertDescription className="text-xs">
            💡 <strong>Dicas para Cadastro:</strong>
            <ul className="list-disc ml-4 mt-2 space-y-1">
              <li>Use números únicos para cada nota fiscal</li>
              <li>Valores devem ser positivos e dentro do limite</li>
              <li>Datas de vencimento devem ser futuras</li>
              <li>Nota pode ser adicionada ao carrinho automaticamente</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
