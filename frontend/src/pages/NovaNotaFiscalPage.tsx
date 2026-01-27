import { useState, useEffect } from "react"
import { useNavigate, Link, useSearchParams, useParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { notaFiscalService } from "@/services/notaFiscalService"
import { empresaService } from "@/services/empresaService"
import { criarNotaFiscalSchema, type CriarNotaFiscalFormData } from "@/schemas"
import { formatCurrency, calcularValorLiquido, formatCNPJ } from "@/lib/formatters"
import type { EmpresaDto, NotaFiscalDto } from "@/types"
import { CabecalhoNovaNotaFiscal } from "@/components/page/novaNotaFiscal/CabecalhoNovaNotaFiscal"

export default function NovaNotaFiscalPage() {
  const navigate = useNavigate()
  const { empresaId: empresaIdParam } = useParams<{ empresaId: string }>()
  const [searchParams] = useSearchParams()
  const empresaIdQuery = searchParams.get("empresaId")
  
  const empresaIdFromUrl = empresaIdParam || empresaIdQuery

  const [loading, setLoading] = useState(false)
  const [loadingEmpresas, setLoadingEmpresas] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [empresas, setEmpresas] = useState<EmpresaDto[]>([])
  const [empresa, setEmpresa] = useState<EmpresaDto | null>(null)
  const [valorLiquido, setValorLiquido] = useState<number | null>(null)
  const [notasAntecipadas, setNotasAntecipadas] = useState<NotaFiscalDto[]>([])

  const form = useForm<CriarNotaFiscalFormData>({
    resolver: zodResolver(criarNotaFiscalSchema),
    defaultValues: {
      EmpresaId: empresaIdFromUrl || "",
      Numero: "",
      Valor: 0,
      DataVencimento: "",
    },
  })

  const empresaId = form.watch("EmpresaId")
  const valor = form.watch("Valor")
  const dataVencimento = form.watch("DataVencimento")

  useEffect(() => {
    loadEmpresas()
  }, [])

  useEffect(() => {
    if (empresaId) {
      const empresaSelecionada = empresas.find(e => e.Id === empresaId)
      if (empresaSelecionada) {
        setEmpresa(empresaSelecionada)
        loadNotasAntecipadas(empresaId)
      }
    }
  }, [empresaId, empresas])

  const loadNotasAntecipadas = async (empresaId: string) => {
    try {
      const notas = await notaFiscalService.listarPorEmpresa(empresaId)
      const antecipadas = notas.filter(n => n.Antecipada)
      setNotasAntecipadas(antecipadas)
    } catch (error) {
      console.error("Erro ao carregar notas antecipadas:", error)
    }
  }

  useEffect(() => {
    if (valor > 0 && dataVencimento) {
      try {
        const liquido = calcularValorLiquido(valor, dataVencimento)
        setValorLiquido(liquido)
      } catch {
        setValorLiquido(null)
      }
    } else {
      setValorLiquido(null)
    }
  }, [valor, dataVencimento])

  const loadEmpresas = async () => {
    try {
      setLoadingEmpresas(true)
      const data = await empresaService.listar()
      setEmpresas(data)
      
      if (empresaIdFromUrl && data.length > 0) {
        const empresaEncontrada = data.find(e => e.Id === empresaIdFromUrl)
        if (empresaEncontrada) {
          form.setValue("EmpresaId", empresaIdFromUrl)
          setEmpresa(empresaEncontrada)
        }
      }
    } catch (err) {
      console.error("Erro ao carregar empresas:", err)
      setError("Erro ao carregar lista de empresas")
    } finally {
      setLoadingEmpresas(false)
    }
  }

  const onSubmit = async (data: CriarNotaFiscalFormData) => {
    try {
      setLoading(true)
      setError(null)
      
      await notaFiscalService.criar(data)
      
      if (empresaIdFromUrl) {
        navigate(`/empresas/${empresaIdFromUrl}/notas?success=true`)
      } else {
        navigate(`/notas?success=true`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao cadastrar nota fiscal")
    } finally {
      setLoading(false)
    }
  }

  const handleValorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0
    form.setValue("Valor", value)
  }

  return (
    <div className="min-h-screen bg-background">
      <CabecalhoNovaNotaFiscal empresaIdParam={empresaIdParam} />

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-5 h-5 bg-primary rounded flex items-center justify-center">
                      <span className="text-white text-xs">📄</span>
                    </div>
                    <div>
                      <h2 className="font-semibold mb-1">Informações da Nota Fiscal</h2>
                      <p className="text-sm text-muted-foreground">
                        Preencha os dados da nova nota fiscal
                      </p>
                    </div>
                  </div>

                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {error && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      )}

                      <FormField
                        control={form.control}
                        name="EmpresaId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Empresa *</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              value={field.value}
                              disabled={!!empresaIdFromUrl || loadingEmpresas}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={loadingEmpresas ? "Carregando empresas..." : "Selecione uma empresa"} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {empresas.map((emp) => (
                                  <SelectItem key={emp.Id} value={emp.Id}>
                                    {emp.Nome} - {formatCNPJ(emp.Cnpj)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {empresa && (
                                <span className="text-green-600">
                                  ✓ Limite disponível: {formatCurrency(empresa.Limite)}
                                </span>
                              )}
                              {empresas.length === 0 && !loadingEmpresas && (
                                <span className="text-orange-600">
                                  Nenhuma empresa cadastrada. <Link to="/empresas/nova" className="underline">Cadastre uma empresa primeiro</Link>
                                </span>
                              )}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="Numero"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Número da Nota Fiscal *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Ex: NF-2024-001"
                                {...field}
                                maxLength={50}
                              />
                            </FormControl>
                            <FormDescription>
                              Máximo 50 caracteres. Deve ser único para esta empresa.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="Valor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Valor da Nota Fiscal *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="R$ 0,00"
                                {...field}
                                onChange={handleValorChange}
                                value={field.value || ""}
                                min="0.01"
                                max="9999999.99"
                                step="0.01"
                              />
                            </FormControl>
                            <FormDescription>
                              Valor deve ser maior que R$ 0,01 e menor que R$ 9.999.999,99
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="DataVencimento"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data de Vencimento *</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormDescription>A data deve ser futura</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-3 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => navigate(-1)}
                          className="flex-1"
                        >
                          Cancelar
                        </Button>
                        <Button type="submit" disabled={loading} className="flex-1">
                          {loading ? "Cadastrando..." : "Cadastrar Nota Fiscal"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            <div className="lg:sticky lg:top-6 lg:self-start space-y-4">
              {empresa && (
                <>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">🏢</span>
                        <h3 className="font-semibold text-sm">Empresa</h3>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">CNPJ</p>
                          <p className="font-medium">{formatCNPJ(empresa.Cnpj)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Razão Social</p>
                          <p className="font-medium">{empresa.Nome}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Ramo</p>
                          <p className="font-medium">{empresa.Ramo}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-sm">Limite de Antecipação</h3>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-baseline">
                          <span className="text-xs text-muted-foreground">Total</span>
                          <span className="font-bold text-blue-600">{formatCurrency(empresa.Limite)}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="text-xs text-muted-foreground">Utilizado</span>
                          <span className="font-semibold text-orange-600">
                            {formatCurrency(notasAntecipadas.reduce((s, n) => s + n.Valor, 0))}
                          </span>
                        </div>
                        <div className="pt-2 border-t flex justify-between items-baseline">
                          <span className="text-xs font-medium">Disponível</span>
                          <span className="font-bold text-lg text-green-600">
                            {formatCurrency(empresa.Limite - notasAntecipadas.reduce((s, n) => s + n.Valor, 0))}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {valor > 0 && dataVencimento && valorLiquido && (
                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-lg">💰</span>
                          <h3 className="font-semibold text-sm">Preview da Antecipação</h3>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs text-muted-foreground mb-0.5">Valor Bruto</p>
                            <p className="text-xl font-bold">{formatCurrency(valor)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-0.5">Valor Líquido</p>
                            <p className="text-2xl font-bold text-green-600">
                              {formatCurrency(valorLiquido)}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-green-200">
                            <p className="text-xs text-muted-foreground mb-0.5">Taxa (4,65% a.m.)</p>
                            <p className="text-sm font-semibold">
                              {formatCurrency(valor - valorLiquido)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
