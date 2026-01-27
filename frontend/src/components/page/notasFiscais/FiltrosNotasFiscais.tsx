import { Filter, FilterX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type StatusFilter = "Todos" | "Pendente" | "No Carrinho" | "Antecipada"

interface FiltrosNotasFiscaisProps {
  statusFilter: StatusFilter
  dateFrom: string
  dateTo: string
  onStatusChange: (status: StatusFilter) => void
  onDateFromChange: (date: string) => void
  onDateToChange: (date: string) => void
  onAtualizar: () => void
  onLimpar: () => void
}

export function FiltrosNotasFiscais({
  statusFilter,
  dateFrom,
  dateTo,
  onStatusChange,
  onDateFromChange,
  onDateToChange,
  onAtualizar,
  onLimpar
}: FiltrosNotasFiscaisProps) {
  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium mb-2 block">Status</label>
            <Select value={statusFilter} onValueChange={(v) => onStatusChange(v as StatusFilter)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Status</SelectItem>
                <SelectItem value="Pendente">Pendente</SelectItem>
                <SelectItem value="No Carrinho">No Carrinho</SelectItem>
                <SelectItem value="Antecipada">Antecipada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium mb-2 block">Período</label>
            <div className="flex gap-2">
              <Input
                type="date"
                placeholder="De"
                value={dateFrom}
                onChange={(e) => onDateFromChange(e.target.value)}
              />
              <span className="flex items-center text-muted-foreground">até</span>
              <Input
                type="date"
                placeholder="Até"
                value={dateTo}
                onChange={(e) => onDateToChange(e.target.value)}
              />
            </div>
          </div>

          <Button variant="default" className="gap-2" onClick={onAtualizar}>
            <Filter className="w-4 h-4" />
            Atualizar
          </Button>

          <Button variant="outline" className="gap-2" onClick={onLimpar}>
            <FilterX className="w-4 h-4" />
            Limpar Filtros
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
