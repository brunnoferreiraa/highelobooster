### 1. Clonar e Instalar Dependências

```bash
# Instalar dependências root
npm install

# Instalar dependências do frontend
cd frontend && npm install

# Instalar dependências do backend
cd ../backend && npm install
```

### 2. Configurar Variáveis de Ambiente

No `frontend/.env.local`, adicione:

```env
# Banco de dados PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/highelo_booster

# Auth e API
NEXT_PUBLIC_API_URL=http://localhost:3000
JWT_SECRET=seu_jwt_secret_super_seguro

# Asaas (Pagamentos via PIX)
ASAAS_API_KEY=sua_chave_asaas
ASAAS_WEBHOOK_TOKEN=seu_token_webhook

# Email (se usar)
SMTP_HOST=seu_smtp_host
SMTP_PORT=587
SMTP_USER=seu_email
SMTP_PASS=sua_senha
```

### 3. Setup do Banco de Dados

```bash
cd frontend

# Criar banco e aplicar migrations
npm run prisma:migrate:dev

# (Opcional) Abrir Prisma Studio para visualizar dados
npm run prisma:studio
```

## 🚀 Como Executar

### Desenvolvimento - Todos os serviços

```bash
# Na raiz do projeto
npm run dev
```

Isso inicia simultaneamente:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001

### Desenvolvimento - Separadamente

```bash
# Terminal 1 - Frontend
npm run dev:frontend

# Terminal 2 - Backend
npm run dev:backend
```

### Produção

```bash
# Build frontend
cd frontend && npm run build && npm start

# No outro terminal
# cd backend && npm start
```

## 📁 Estrutura do Projeto

### Frontend (`/frontend`)

```
app/
├── page.tsx                          # Landing page
├── login/page.tsx                   # Login de usuários
├── dashboard/                       # Dashboard do usuário
├── admin/page.tsx                   # Admin dashboard
├── checkout/[orderId]/page.tsx      # Página de checkout
├── contato/page.tsx                 # Formulário de contato
├── elojob-lol/page.tsx             # Serviço ELO Job LOL
├── elojob-valorant/page.tsx        # Serviço ELO Job Valorant
├── duojob-lol/page.tsx             # Serviço Duo Job LOL
├── duojob-valorant/page.tsx        # Serviço Duo Job Valorant
├── api/                            # API Routes (Next.js)
│   ├── auth/                       # Autenticação
│   │   ├── login/route.ts
│   │   ├── register/route.ts
│   │   ├── logout/route.ts
│   │   └── session/route.ts
│   ├── orders/                     # Gerenciamento de pedidos
│   ├── payments/                   # Integração Asaas
│   ├── quote/                      # Gerador de cotações
│   ├── contact/                    # Leads de contato
│   └── admin/                      # Endpoints admin
├── _components/                    # Componentes React
│   ├── landing-page.tsx
│   ├── login-page-client.tsx
│   ├── admin-dashboard-client.tsx
│   ├── checkout-page-client.tsx
│   ├── site-header.tsx
│   └── site-footer.tsx
└── lib/
    ├── admin/                      # Tipos admin
    └── server/                     # Funções servidor
        ├── db.ts                   # Cliente Prisma
        ├── auth.ts                 # Lógica autenticação
        ├── orders.ts               # Lógica pedidos
        ├── payments.ts             # Lógica pagamentos
        ├── quotes.ts               # Lógica cotações
        └── validation.ts           # Validações
```

### Backend (`/backend`)

```
index.js                            # Servidor Express
Endpoints demo para testes
```

## 🔄 Fluxos Principais

### 1. **Fluxo de Registro e Login**
