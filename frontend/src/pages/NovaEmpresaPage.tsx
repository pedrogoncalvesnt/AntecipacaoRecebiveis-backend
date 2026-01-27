import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, AlertCircle } from "lucide-react"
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
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { empresaService } from "@/services/empresaService"
import { criarEmpresaSchema, type CriarEmpresaFormData } from "@/schemas"
import { formatCurrency, calcularLimite, formatCNPJ } from "@/lib/formatters"
import { RamoAtividade } from "@/types"

export default function NovaEmpresaPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [limiteCalculado, setLimiteCalculado] = useState<number | null>(null)

  const form = useForm<CriarEmpresaFormData>({
    resolver: zodResolver(criarEmpresaSchema),
    defaultValues: {
      Cnpj: "",
      Nome: "",
      FaturamentoMensal: 0,
      Ramo: RamoAtividade.Servicos,
    },
  })

  // Watch dos campos para calcular limite em tempo real
  const faturamento = form.watch("FaturamentoMensal")
  const ramo = form.watch("Ramo")

  useEffect(() => {
    if (faturamento > 0 && ramo) {
      const limite = calcularLimite(faturamento, ramo)
      setLimiteCalculado(limite)
    } else {
      setLimiteCalculado(null)
    }
  }, [faturamento, ramo])

  const onSubmit = async (data: CriarEmpresaFormData) => {
    try {
      setLoading(true)
      setError(null)
      
      const empresa = await empresaService.criar(data)
      navigate(`/empresas/${empresa.Id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao cadastrar empresa")
    } finally {
      setLoading(false)
    }
  }

  const handleCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "")
    const formatted = formatCNPJ(value)
    form.setValue("Cnpj", formatted)
  }

  const handleFaturamentoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0
    form.setValue("FaturamentoMensal", value)
  }

  const taxaAntecipacao = 4.65

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white">
        <div className="container mx-auto px-6 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm hover:text-primary">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Nova Empresa</h1>
            <p className="text-muted-foreground">
              Preencha os dados para cadastrar uma nova empresa no sistema
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {error && (
                        <div className="bg-destructive/10 text-destructive p-4 rounded-lg flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{error}</p>
                        </div>
                      )}

                      <FormField
                        control={form.control}
                        name="Cnpj"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>CNPJ *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="00.000.000/0000-00"
                                {...field}
                                onChange={handleCnpjChange}
                                maxLength={18}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="Nome"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome da Empresa *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Digite o nome da empresa"
                                {...field}
                                maxLength={200}
                              />
                            </FormControl>
                            <p className="text-xs text-muted-foreground">
                              0/200 caracteres
                            </p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="FaturamentoMensal"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Faturamento Mensal *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="R$ 0,00"
                                {...field}
                                onChange={handleFaturamentoChange}
                                value={field.value || ""}
                                min="0"
                                max="99999999.99"
                                step="0.01"
                              />
                            </FormControl>
                            <p className="text-xs text-muted-foreground">
                              Limite máximo: R$ 99.999.999,99
                            </p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="Ramo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ramo de Atividade *</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selecione o ramo de atividade" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value={RamoAtividade.Servicos}>
                                  Serviços
                                </SelectItem>
                                <SelectItem value={RamoAtividade.Produtos}>
                                  Produtos
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex gap-3 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => navigate("/")}
                          className="flex-1"
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="submit"
                          disabled={loading}
                          className="flex-1"
                        >
                          {loading ? "Cadastrando..." : "Cadastrar Empresa"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary text-sm">ℹ️</span>
                    </div>
                    <h3 className="font-semibold">Preview do Limite</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Faturamento Informado
                      </p>
                      <p className="text-2xl font-bold">
                        {formatCurrency(faturamento || 0)}
                      </p>
                    </div>

                    <div className="border-t pt-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Limite Calculado
                      </p>
                      <p className="text-3xl font-bold text-primary">
                        {limiteCalculado !== null
                          ? formatCurrency(limiteCalculado)
                          : "R$ 0,00"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Baseado em {faturamento ? Math.round((limiteCalculado || 0) / faturamento * 100) : 0}% do faturamento
                      </p>
                    </div>

                    <div className="border-t pt-4">
                      <p className="text-sm text-muted-foreground mb-2">
                        Taxa de Antecipação
                      </p>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-center">
                          <span className="text-2xl font-bold">{taxaAntecipacao}%</span>
                          <span className="text-xs text-muted-foreground block mt-1">
                            Mensal
                          </span>
                        </p>
                      </div>
                    </div>

                    {limiteCalculado === null || limiteCalculado === 0 ? (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
                        <p className="text-xs text-yellow-800">
                          ⚠️ O limite será calculado automaticamente baseado no
                          faturamento mensal informado.
                        </p>
                      </div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
