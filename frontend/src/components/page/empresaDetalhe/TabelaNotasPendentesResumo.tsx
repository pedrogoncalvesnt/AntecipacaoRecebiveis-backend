import { Link } from "react-router-dom"
import { FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

interface TabelaNotasPendentesResumoProps {
  notas: NotaFiscalDto[]
  empresaId: string
  onAdicionarAoCarrinho: (notaId: string) => void
}

export function TabelaNotasPendentesResumo({
  notas,
  empresaId,
  onAdicionarAoCarrinho
}: TabelaNotasPendentesResumoProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Notas Fiscais Pendentes</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Gerencie e adicione notas ao carrinho
            </p>
          </div>
          <Link to={`/empresas/${empresaId}/notas`}>
            <Button variant="outline" size="sm">Ver todas</Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {notas.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Nenhuma nota pendente</h3>
            <p className="text-muted-foreground mb-6">
              Cadastre novas notas fiscais para antecipação
            </p>
            <Link to={`/notas/nova?empresaId=${empresaId}`}>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Cadastrar Nota Fiscal
              </Button>
            </Link>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NÚMERO</TableHead>
                <TableHead>VALOR</TableHead>
                <TableHead>VENCIMENTO</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className="text-right">AÇÃO</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notas.slice(0, 5).map((nota) => (
                <TableRow key={nota.Id}>
                  <TableCell className="font-medium">{nota.Numero}</TableCell>
                  <TableCell>{formatCurrency(nota.Valor)}</TableCell>
                  <TableCell>{formatDate(nota.DataVencimento)}</TableCell>
                  <TableCell>
                    <Badge variant="success">Pendente</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      onClick={() => onAdicionarAoCarrinho(nota.Id)}
                    >
                      Adicionar ao Carrinho
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
