# Cadastro de Pessoas e Atividades

Aplicação web fullstack para cadastro de usuários e gerenciamento de atividades, com autenticação JWT, controle de acesso por roles e fluxo de aprovação.

## Stack

**Backend:** Node.js, Express, TypeScript, Sequelize, SQLite, JWT, bcryptjs  
**Frontend:** Angular 21, NgZorro, Bootstrap, TypeScript  
**Infra:** Docker, Docker Compose, Nginx  
**Qualidade:** ESLint, Prettier, Jest (backend), Vitest (frontend)

## Execução com Docker

```bash
docker-compose up --build
```

- **Frontend:** http://localhost:4200
- **Backend API:** http://localhost:3000/api

## Execução Local

### Backend

```bash
cd backend
npm install
npm run dev
```

Roda na porta `3000`. O banco SQLite é criado automaticamente.

### Frontend

```bash
cd frontend
npm install
npx ng serve
```

Roda na porta `4200`.

## Credenciais

| Role  | E-mail            | Senha    |
|-------|-------------------|----------|
| Admin | admin@admin.com   | admin123 |

A seeder gera automaticamente 5 gerentes e 50 usuários vinculados (10 por gerente) com dados aleatórios. Todos usam a senha `admin123`.

## Testes

```bash
cd backend && npm test
cd frontend && npx ng test
```

## Lint & Format

```bash
cd backend && npm run lint
cd frontend && npm run lint

cd backend && npm run format
cd frontend && npm run format
```

## Funcionalidades

### Autenticação
- Login com JWT
- Auto-cadastro com aprovação pendente
- Controle de acesso por role (admin, gerente, user)

### Fluxo de Aprovação
- Novos cadastros ficam com status `pending`
- Admin aprova e define role (gerente ou user)
- Gerente aprova e vincula o user a si

### Usuários (Pessoas)
- Campos: nome, telefone, e-mail, endereço completo (rua, número, complemento, cidade)
- Admin vê todos os usuários
- Gerente vê seus subordinados
- User vê apenas seu perfil
- Filtros server-side: nome, e-mail, telefone e status (com debounce)

### Atividades
- Campos: nome, descrição, data de início, data de término, data de criação
- Vinculação a usuários: admin/gerente escolhem o responsável, user cria para si
- Admin não pode receber atividades
- Admin vê todas as atividades, gerente vê as suas e dos subordinados, user vê as próprias
- Filtro por responsável (admin/gerente)

## Decisões Técnicas

- **SQLite** como banco de dados para zero dependências externas — basta rodar
- **Docker Compose** orquestra backend + frontend com Nginx como proxy reverso
- **Standalone Components** (Angular 21) sem NgModules, com lazy loading em todas as features
- **Functional Guards e Interceptors** seguindo o padrão moderno do Angular
- **UUID como PK** evita exposição de IDs sequenciais
- **Separação clara**: services contêm lógica de negócio, controllers são finos, routes apenas conectam
- **Inline templates** nos componentes Angular mantendo tudo coeso em único arquivo
- **Validação em duas camadas**: middleware de validação nas rotas + constraints do Sequelize
- **Seeder com @faker-js/faker** gera dados realistas sem mock hardcoded
- **RBAC (Role-Based Access Control)** com middleware dedicado e scoping em services
- **Paginação server-side** com `findAndCountAll` do Sequelize

## Estrutura

```
├── backend/
│   ├── src/
│   │   ├── config/        # Database, seeder
│   │   ├── controllers/   # Request handlers (thin)
│   │   ├── middlewares/    # Auth, role, error handling
│   │   ├── models/        # Sequelize models (User, Activity)
│   │   ├── routes/        # Route definitions
│   │   ├── services/      # Business logic
│   │   ├── types/         # TypeScript interfaces e DTOs
│   │   └── utils/         # Token, error, wrap, validate
│   └── tests/
├── frontend/
│   └── src/app/
│       ├── core/          # Guards, interceptors, services, models
│       ├── features/
│       │   ├── auth/      # Login, Register
│       │   ├── users/     # Listagem, aprovação, edição
│       │   └── activities/# CRUD com vinculação a usuários
│       └── layout/        # Shell com navbar contextual por role
├── docker-compose.yml
└── README.md
```
