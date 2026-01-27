# Frontend - Antecipação de Recebíveis

Frontend React + TypeScript integrado com a API de Antecipação de Recebíveis.

## Stack

- **Vite** + **React** + **TypeScript**
- **shadcn/ui** (Tailwind CSS + componentes)
- **React Router** (navegação)
- **Axios** (chamadas HTTP)
- **React Hook Form** + **Zod** (validação de formulários)

## Setup

1. **Instalar dependências**:
   ```bash
   npm install
   ```

2. **Configurar variáveis de ambiente**:
   
   Edite o arquivo `.env` e ajuste a URL do backend:
   ```
   VITE_API_BASE_URL=http://localhost:5000
   ```

3. **Rodar em desenvolvimento**:
   ```bash
   npm run dev
   ```

4. **Build para produção**:
   ```bash
   npm run build
   ```

## Estrutura de pastas

```
src/
├── components/       # Componentes reutilizáveis e UI (shadcn/ui)
│   └── ui/          # Componentes shadcn/ui (Button, Card, Input, Form, etc.)
├── lib/             # Utilitários (axios, formatters, utils)
├── services/        # Serviços de API (empresaService, notaFiscalService)
├── types/           # Tipos TypeScript (DTOs, Requests, Responses)
├── schemas/         # Schemas Zod para validação
├── pages/           # Páginas/telas da aplicação
└── hooks/           # Custom hooks (a implementar)
```

## Páginas Implementadas

### ✅ Página Principal - Listagem de Empresas (`/`)
- Cards de métricas agregadas (total, volume, ativas, limite)
- Grid de cards de empresas com informações completas
- Busca por CNPJ/nome/ramo
- Navegação para "Nova Empresa" e detalhes de cada empresa
- Estado vazio com call-to-action

### ✅ Nova Empresa (`/empresas/nova`)
- Formulário com validação Zod
- Preview dinâmico do limite calculado em tempo real
- Máscara de CNPJ
- Select para ramo de atividade (Serviços/Produtos)
- Cálculo automático baseado em faturamento + ramo
- Exibição da taxa de antecipação (4,65% ao mês)

### ✅ Detalhe da Empresa + Carrinho (`/empresas/:empresaId`)
- Informações completas da empresa
- Card com limite de antecipação (visual de progresso)
- Tabela do carrinho com notas adicionadas
- Ações: adicionar/remover notas do carrinho
- Botão "Efetivar Antecipação" que abre modal
- Integração completa com modal de confirmação e sucesso

### ✅ Listagem de Notas Fiscais (`/notas`)
- Cards de métricas (pendentes, no carrinho, antecipadas, valor total)
- Filtros por status e período (data de vencimento)
- Tabela com todas as notas e badges de status
- Checkbox para seleção múltipla
- Ações individuais e em lote (adicionar/remover carrinho)
- Paginação

### ✅ Nova Nota Fiscal (`/notas/nova`)
- Formulário com validação Zod
- Campo para ID da empresa (com validação e preview dos dados)
- Preview dinâmico do valor líquido calculado
- Cards laterais: informações da empresa + limite de antecipação
- Cálculo de taxa e prazo em tempo real
- Dicas para cadastro

### ✅ Modais de Antecipação
**Modal de Confirmação:**
- Preview dos valores (bruto vs líquido)
- Lista de notas a serem antecipadas
- Informações da empresa e limite
- Alerta sobre irreversibilidade da ação
- Botões de cancelar e confirmar

**Modal de Sucesso:**
- Ícone de sucesso e mensagem confirmação
- Resumo: total bruto, total líquido
- Informações da empresa (CNPJ, limite)
- Lista detalhada de cada nota antecipada (bruto → líquido)
- Alert com valor disponível para saque
- Transição automática após confirmação

## Próximas Telas (Aguardando Referências Visuais)

## Observações Importantes

### Backend
- O endpoint `/api/empresas` (GET - listar todas) não existe no backend atual
- A página de listagem está preparada mas retornará lista vazia até o endpoint ser implementado
- Todos os demais endpoints estão integrados corretamente

### Validações Implementadas
- **CNPJ**: 14-18 caracteres, formato XX.XXX.XXX/XXXX-XX
- **Nome**: Máximo 200 caracteres
- **Faturamento**: Entre 0 e 99.999.999,99
- **Ramo**: Enum validado (Servicos/Produtos)

### Cálculo de Limite (Replicado do Backend)
- Faturamento < R$ 10k: Limite = 0
- Faturamento R$ 10k-50k: Limite = 50% do faturamento
- Faturamento R$ 50k-100k:
  - Serviços: 55% do faturamento
  - Produtos: 60% do faturamento
- Faturamento > R$ 100k:
  - Serviços: 60% do faturamento
  - Produtos: 65% do faturamento

## Como Testar

1. Execute o backend na porta configurada (padrão: 5000)
2. Execute `npm run dev` no frontend
3. Acesse `http://localhost:5173`
4. Teste o fluxo:
   - Clicar em "Nova Empresa"
   - Preencher formulário (o limite é calculado automaticamente)
   - Submeter e ser redirecionado para o detalhe (quando implementado)

## Componentes shadcn/ui Disponíveis

- ✅ Button
- ✅ Card
- ✅ Input
- ✅ Label
- ✅ Select
- ✅ Form (React Hook Form integration)
- ✅ Dialog (Modal)
- ✅ Alert
- ✅ Badge
- ✅ Checkbox
- ✅ Table

## Fluxo Completo de Antecipação

1. **Cadastrar Empresa** → Acessa `/empresas/nova` e preenche dados
2. **Acessar Dashboard** → Clica em "Acessar Dashboard" no card da empresa
3. **Cadastrar Notas** → Dentro do dashboard, clica em "Nova Nota"
4. **Adicionar ao Carrinho** → Notas são adicionadas automaticamente ou via listagem
5. **Revisar Carrinho** → Visualiza todas as notas no carrinho com totais
6. **Efetivar Antecipação** → Clica em "Efetivar Antecipação"
7. **Confirmar** → Modal mostra preview e permite confirmar
8. **Sucesso** → Modal de sucesso mostra resumo detalhado da operação

## Próximos Passos
