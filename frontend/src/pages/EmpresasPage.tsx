import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Plus, TrendingUp, Building2, Activity, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { empresaService } from "@/services/empresaService"
import { notaFiscalService } from "@/services/notaFiscalService"
import { formatCurrency, formatCNPJ, getRamoLabel } from "@/lib/formatters"
import type { EmpresaComEstatisticas } from "@/types"

export default function EmpresasPage() {
  const [empresas, setEmpresas] = useState<EmpresaComEstatisticas[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadEmpresas()
  }, [])

  const loadEmpresas = async () => {
    try {
      setLoading(true)
      const data = await empresaService.listar()
      
      const empresasComStats: EmpresaComEstatisticas[] = await Promise.all(
        data.map(async (emp) => {
          try {
            const notas = await notaFiscalService.listarPorEmpresa(emp.Id)
            
            const notasAntecipadas = notas.filter(n => n.Antecipada)
            const notasPendentes = notas.filter(n => !n.Antecipada) 
            
            const valorAntecipado = notasAntecipadas.reduce((sum, n) => sum + n.Valor, 0)
            const valorPendente = notasPendentes.reduce((sum, n) => sum + n.Valor, 0)
            const limiteUsado = valorAntecipado 
            const valorDisponivel = emp.Limite - limiteUsado
            
            return {
              ...emp,
              limiteUsado,
              valorAntecipado,
              valorPendente,
              valorDisponivel,
            }
          } catch (error) {
            console.error(`Erro ao carregar notas da empresa ${emp.Nome}:`, error)
            return {
              ...emp,
              limiteUsado: 0,
              valorAntecipado: 0,
              valorPendente: 0,
              valorDisponivel: emp.Limite,
            }
          }
        })
      )
      
      setEmpresas(empresasComStats)
    } catch (error) {
      console.error("Erro ao carregar empresas:", error)
    } finally {
      setLoading(false)
    }
  }

  const totalEmpresas = empresas.length
  const volumeTotal = empresas.reduce((sum, e) => sum + e.FaturamentoMensal, 0)
  const empresasAtivas = empresas.length 
  const limiteDisponivel = empresas.reduce((sum, e) => sum + e.valorDisponivel, 0)

  const empresasFiltradas = empresas.filter(
    (e) =>
      e.Nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.Cnpj.includes(searchTerm) ||
      getRamoLabel(e.Ramo).toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Antecipação</h1>
              <p className="text-xs text-muted-foreground">Sistema de Recebíveis</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Pedro Gonçalves</span>
            <span className="text-xs text-muted-foreground">Administrador</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">Empresas Cadastradas</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Gerencie e acesse o sistema de antecipação de cada empresa
            </p>
          </div>
          <Link to="/empresas/nova">
            <Button size="lg" className="gap-2">
              <Plus className="w-4 h-4" />
              Nova Empresa
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total de Empresas</p>
                  <h3 className="text-3xl font-bold">{totalEmpresas}</h3>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Volume Total</p>
                  <h3 className="text-3xl font-bold">{formatCurrency(volumeTotal)}</h3>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Empresas Ativas</p>
                  <h3 className="text-3xl font-bold">{empresasAtivas}</h3>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Limite Disponível</p>
                  <h3 className="text-3xl font-bold">{formatCurrency(limiteDisponivel)}</h3>
                  <p className="text-xs text-muted-foreground mt-1">Soma de todos os limites</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <Input
              placeholder="Buscar por CNPJ, nome ou ramo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Carregando empresas...
          </div>
        ) : empresasFiltradas.length === 0 ? (
          <div className="text-center py-12">
            <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Nenhuma empresa encontrada</h3>
            <p className="text-muted-foreground mb-6">
              Comece cadastrando sua primeira empresa para acessar o sistema de antecipação
            </p>
            <Link to="/empresas/nova">
              <Button size="lg" className="gap-2">
                <Plus className="w-4 h-4" />
                Cadastrar Primeira Empresa
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {empresasFiltradas.map((empresa) => (
                <Card key={empresa.Id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{empresa.Nome}</h3>
                          <p className="text-xs text-muted-foreground">
                            {formatCNPJ(empresa.Cnpj)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Ramo:</span>
                        <span className="font-medium">{getRamoLabel(empresa.Ramo)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Faturamento:</span>
                        <span className="font-medium">
                          {formatCurrency(empresa.FaturamentoMensal)}/mês
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Limite Total:</span>
                        <span className="font-medium">{formatCurrency(empresa.Limite)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Limite Usado:</span>
                        <span className="font-medium">
                          {formatCurrency(empresa.limiteUsado)} /{" "}
                          {formatCurrency(empresa.Limite)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4 pt-4 border-t">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Antecipado</p>
                        <p className="text-sm font-semibold text-blue-600">
                          {formatCurrency(empresa.valorAntecipado)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Pendente</p>
                        <p className="text-sm font-semibold text-orange-600">
                          {formatCurrency(empresa.valorPendente)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Disponível</p>
                        <p className="text-sm font-semibold text-green-600">
                          {formatCurrency(empresa.valorDisponivel)}
                        </p>
                      </div>
                    </div>

                    <Link to={`/empresas/${empresa.Id}`}>
                      <Button className="w-full" variant="default">
                        Acessar Dashboard
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 mt-6">
              <p className="text-sm text-muted-foreground">
                Mostrando 1 de {empresasFiltradas.length} empresas
              </p>
            </div>
          </>
        )}
      </main>

      <footer className="border-t py-6 mt-12">
        <div className="container mx-auto px-6 flex items-center justify-between text-sm text-muted-foreground">
          <p>© 2026 Sistema de Antecipação. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">
              Suporte
            </a>
            <a href="#" className="hover:text-foreground">
              Documentação
            </a>
            <a href="#" className="hover:text-foreground">
              Termos de Uso
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
