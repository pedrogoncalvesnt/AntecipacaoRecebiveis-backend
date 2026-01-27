import { Button } from "@/components/ui/button"

interface BarraAcoesEmLoteProps {
  quantidadeSelecionadas: number
  onAdicionarSelecionadas: () => void
}

export function BarraAcoesEmLote({
  quantidadeSelecionadas,
  onAdicionarSelecionadas
}: BarraAcoesEmLoteProps) {
  if (quantidadeSelecionadas === 0) {
    return null
  }

  return (
    <div className="mt-4 flex items-center justify-between p-4 bg-muted rounded-lg">
      <p className="text-sm font-medium">
        {quantidadeSelecionadas} selecionada(s)
      </p>
      <Button onClick={onAdicionarSelecionadas}>
        Adicionar Selecionadas ao Carrinho
      </Button>
    </div>
  )
}
