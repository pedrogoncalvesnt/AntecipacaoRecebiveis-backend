# AntecipacaoRecebiveis - Backend API

Sistema de antecipação de recebíveis desenvolvido em **.NET 8** com **C# 12**.

## Sobre o Projeto

A **antecipação de recebíveis** permite que empresas recebam antecipadamente valores de vendas realizadas a prazo, através de notas fiscais. Ao invés de esperar o vencimento, a empresa pode solicitar a antecipação junto a instituições financeiras, recebendo o valor com desconto (deságio) calculado com base no prazo e taxa de juros.

### Objetivo

Este sistema oferece um serviço completo de antecipação de recebíveis onde empresas podem:
- Cadastrar-se e ter seu limite de crédito calculado automaticamente
- Gerenciar notas fiscais
- Selecionar notas para antecipação através de um carrinho
- Efetivar a antecipação com cálculo automático de valores

### Regras de Negócio

**Cálculo de Limite de Crédito:**
- **R$ 10.000 a R$ 50.000**: 50% do faturamento mensal
- **R$ 50.001 a R$ 100.000**:
  - Serviços: 55% do faturamento
  - Produtos: 60% do faturamento
- **Acima de R$ 100.001**:
  - Serviços: 60% do faturamento
  - Produtos: 65% do faturamento

**Cálculo de Antecipação:**
- **Taxa**: 4,65% ao mês
- **Prazo**: Dias entre a data atual e o vencimento da nota fiscal
- **Fórmula do Deságio**: `ValorNF / (1 + Taxa)^(Prazo / 30)`
- **Valor Líquido**: `ValorNF - Deságio`

## Tecnologias

- .NET 8
- C# 12
- ASP.NET Core Web API
- Entity Framework Core
- SQL Server
- Docker & Docker Compose
- Arquitetura em Camadas (API, Application, Domain, Infrastructure)

## Endpoints

### **Empresas**

- `GET /api/empresas` - Lista todas as empresas cadastradas
- `POST /api/empresas` - Cadastra uma nova empresa
- `GET /api/empresas/{id}` - Busca empresa por ID

### **Notas Fiscais**

- `GET /api/empresas/{empresaId}/notas` - Lista notas fiscais da empresa
- `POST /api/notasfiscais` - Cria uma nova nota fiscal
- `GET /api/notasfiscais/{id}` - Busca nota fiscal por ID

### **Carrinho de Antecipação**

- `POST /api/empresas/{empresaId}/carrinho/notas/{notaId}` - Adiciona nota ao carrinho
- `GET /api/empresas/{empresaId}/carrinho` - Consulta carrinho da empresa
- `DELETE /api/empresas/{empresaId}/carrinho/notas/{notaId}` - Remove nota do carrinho

### **Antecipação**

- `POST /api/empresas/efetivar-antecipacao?empresaId={id}` - Efetiva antecipação das notas selecionadas

**Exemplo de Resposta:**
```json
{
  "cnpj": "12.345.678/0001-90",
  "limite": 50000,
  "notas_fiscais": [
    { "numero": "123", "valor_bruto": 10000, "valor_liquido": 9534.88 }
  ],
  "total_liquido": 9534.88,
  "total_bruto": 10000
}
```

## Funcionalidades

- Cadastro e gestão de empresas
- Gerenciamento de notas fiscais
- Sistema de carrinho para seleção de recebíveis
- Validação de regras de negócio:
  - Limite de crédito disponível
  - Notas já antecipadas
    - Status da nota fiscal
  - Efetivação de antecipação com cálculo automático

  ## Arquitetura

```
AntecipacaoRecebiveis/
??? API/                    # Controllers e configuração da API
??? Application/            # Services e casos de uso
??? Domain/                 # Entidades, DTOs e interfaces
??? Infrastructure/         # Repositórios e acesso a dados (EF Core)
```

## Como Executar

### **Com Docker Compose (Recomendado)**

```bash
# Windows PowerShell
$env:SA_PASSWORD="SuaSenha@123"

# Linux/macOS
export SA_PASSWORD="SuaSenha@123"

# Subir os serviços
docker-compose up -d
```

**Serviços disponíveis:**
- API: http://localhost:8080
- Swagger: http://localhost:8080/swagger
- SQL Server: localhost:1433

**Ver logs:**
```bash
docker logs -f antecipacaorecebiveis.api
```

**Parar containers:**
```bash
docker-compose down
```

**Remover volumes:**
```bash
docker-compose down -v
```

### **Execução Local**

```bash
# Clone o repositório
git clone https://github.com/pedrogoncalvesnt/AntecipacaoRecebiveis-backend

# Navegue até a pasta do projeto
cd AntecipacaoRecebiveis-backend

# Restaure as dependências
dotnet restore

# Configure a connection string via User Secrets (recomendado)
# Exemplo de formato:
# "Server=localhost,1433;Database=AntecipacaoRecebiveisDb;User Id=sa;Password=<SENHA>;TrustServerCertificate=True;"

# Execute o projeto
dotnet run --project AntecipacaoRecebiveis.API
```

## Teste Manual

1. Criar uma empresa via `POST /api/empresas`
2. Criar nota fiscal via `POST /api/notasfiscais`
3. Adicionar nota ao carrinho via `POST /api/empresas/{empresaId}/carrinho/notas/{notaId}`
4. Visualizar carrinho via `GET /api/empresas/{empresaId}/carrinho`
5. Efetivar antecipação via `POST /api/empresas/efetivar-antecipacao?empresaId={id}`

## Notas

Projeto desenvolvido como demonstração de habilidades em:
- Clean Architecture
- RESTful APIs
- .NET Core moderno
- Padrões de design e boas práticas
- Docker e containerização

---

**Desenvolvido por:** [Pedro Gonçalves](https://github.com/pedrogoncalvesnt)