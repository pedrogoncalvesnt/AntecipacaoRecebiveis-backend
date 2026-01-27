import { Download, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDate } from "@/lib/formatters"
import type { NotaFiscalDto } from "@/types"

type StatusFilter = "Todos" | "Pendente" | "No Carrinho" | "Antecipada"

interface TabelaNotasFiscaisProps {
  notas: NotaFiscalDto[]
  notasSelecionadas: string[]
  onSelecionarTodas: (checked: boolean) => void
  onSelecionarNota: (notaId: string, checked: boolean) => void
  onAdicionarAoCarrinho: (notaId: string) => void
  onRemoverDoCarrinho: (notaId: string) => void
  getNotaStatus: (nota: NotaFiscalDto) => StatusFilter
}

export function TabelaNotasFiscais({
  notas,
  notasSelecionadas,
  onSelecionarTodas,
  onSelecionarNota,
  onAdicionarAoCarrinho,
  onRemoverDoCarrinho,
  getNotaStatus
}: TabelaNotasFiscaisProps) {
  if (notas.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="text-muted-foreground">
            Nenhuma nota fiscal encontrada com os filtros aplicados.
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Lista de Notas Fiscais</h3>
          
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={notasSelecionadas.length === notas.length}
                  onCheckedChange={onSelecionarTodas}
                />
              </TableHead>
              <TableHead>NÚMERO</TableHead>
              <TableHead>VALOR</TableHead>
              <TableHead>VENCIMENTO</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className="text-right">AÇÕES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {notas.map((nota) => {
              const status = getNotaStatus(nota)
              const isPendente = status === "Pendente"
              return (
                <TableRow key={nota.Id}>
                  <TableCell>
                    <Checkbox
                      checked={notasSelecionadas.includes(nota.Id)}
                      onCheckedChange={(checked) =>
                        onSelecionarNota(nota.Id, checked as boolean)
                      }
                      disabled={!isPendente}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{nota.Numero}</TableCell>
                  <TableCell>{formatCurrency(nota.Valor)}</TableCell>
                  <TableCell>{formatDate(nota.DataVencimento)}</TableCell>
                  <TableCell>
                    {status === "Pendente" && (
                      <Badge variant="success">Pendente</Badge>
                    )}
                    {status === "No Carrinho" && (
                      <Badge variant="warning">No Carrinho</Badge>
                    )}
                    {status === "Antecipada" && (
                      <Badge variant="destructive">Antecipada</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {status === "Pendente" && (
                      <Button
                        size="sm"
                        onClick={() => onAdicionarAoCarrinho(nota.Id)}
                      >
                        Adicionar ao Carrinho
                      </Button>
                    )}
                    {status === "No Carrinho" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => onRemoverDoCarrinho(nota.Id)}
                      >
                        Remover do Carrinho
                      </Button>
                    )}
                    {status === "Antecipada" && (
                      <span className="text-sm text-muted-foreground">
                        Antecipada
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        {notas.length > 0 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <p className="text-sm text-muted-foreground">
              Mostrando {notas.length} nota(s)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
