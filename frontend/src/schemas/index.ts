import { z } from "zod"
import { RamoAtividade } from "@/types"

export const criarEmpresaSchema = z.object({
  Cnpj: z
    .string()
    .min(14, "CNPJ deve ter no mínimo 14 caracteres")
    .max(18, "CNPJ deve ter no máximo 18 caracteres")
    .regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, "CNPJ inválido"),
  Nome: z
    .string()
    .min(1, "Nome é obrigatório")
    .max(200, "Nome deve ter no máximo 200 caracteres"),
  FaturamentoMensal: z
    .number()
    .min(0, "Faturamento deve ser maior ou igual a zero")
    .max(99999999.99, "Faturamento excede o limite permitido"),
  Ramo: z.nativeEnum(RamoAtividade, {
    errorMap: () => ({ message: "Selecione um ramo de atividade válido" }),
  }),
})

export const criarNotaFiscalSchema = z.object({
  EmpresaId: z.string().uuid("ID da empresa inválido"),
  Numero: z
    .string()
    .min(1, "Número da nota é obrigatório")
    .max(50, "Número deve ter no máximo 50 caracteres"),
  Valor: z
    .number()
    .min(0.01, "Valor deve ser maior que zero")
    .max(9999999.99, "Valor excede o limite permitido"),
  DataVencimento: z
    .string()
    .refine((date) => new Date(date) > new Date(), {
      message: "Data de vencimento deve ser futura",
    }),
})

export type CriarEmpresaFormData = z.infer<typeof criarEmpresaSchema>
export type CriarNotaFiscalFormData = z.infer<typeof criarNotaFiscalSchema>
