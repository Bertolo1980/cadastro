# Cadastro de Clientes — Spring Boot + React

Aplicação full-stack de **Cadastro de Clientes** desenvolvida com **Spring Boot 3 (Java 21)** no backend, banco **H2 em memória** e **React + TypeScript + Vite** no frontend.

## Funcionalidades

- Listagem de clientes com busca em tempo real por nome, e-mail, CPF ou telefone
- Cadastro de novos clientes com máscara automática de CPF e telefone
- Edição de clientes existentes
- Exclusão com modal de confirmação
- Validação de dados no frontend e backend (Bean Validation + prevenção de e-mail/CPF duplicados)
- Dados iniciais populados automaticamente via `DataSeeder`
- Testes de integração da API REST com `MockMvc`

## Estrutura do Projeto

```text
.
├── vercel.json   # Configuração pronta para deploy do frontend na Vercel
├── backend/      # API REST Spring Boot 3 + Spring Data JPA + H2 (+ Dockerfile)
└── frontend/     # Interface web React + TypeScript + Vite
```

## Como executar localmente

### 1. Backend (Spring Boot)

Pré-requisitos: **Java 21** e **Maven 3.9+** (ou use o wrapper `./mvnw`).

```bash
cd backend
mvn spring-boot:run
```

A API ficará disponível em `http://localhost:8080/api/clientes`.

- Console do H2: `http://localhost:8080/h2-console`
  - **JDBC URL:** `jdbc:h2:mem:clientesdb`
  - **User Name:** `sa`
  - **Password:** *(em branco)*

### 2. Frontend (React + Vite)

Pré-requisitos: **Node.js 20+**.

```bash
cd frontend
npm install
npm run dev
```

Acesse a aplicação em `http://localhost:5173`.

## Deploy na Vercel (Frontend) + Render/Railway (Backend)

> **Importante:** a Vercel hospeda o frontend React/Vite nativamente, mas não executa servidores Java/Spring Boot. Para colocar o sistema completo no ar:

### 1. Subir o Backend Spring Boot (Render ou Railway)

1. Crie um novo **Web Service** no [Render](https://render.com) (ou [Railway](https://railway.app)) conectado a este repositório.
2. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker` (usa automaticamente `backend/Dockerfile`)
3. Após o deploy, copie a URL gerada (ex.: `https://cadastro-api.onrender.com`).

### 2. Subir o Frontend React na Vercel

1. Acesse [vercel.com/new](https://vercel.com/new) e importe este repositório (`Bertolo1980/cadastro_java`).
2. O arquivo `vercel.json` na raiz já configura automaticamente o build de `frontend/` para `frontend/dist`.
3. **Sem `VITE_API_URL`:** o app funciona automaticamente no modo **Local (Vercel)** usando `localStorage` do navegador (com os 4 clientes iniciais).
4. **Com backend Spring Boot na nuvem:** em **Environment Variables**, adicione `VITE_API_URL` apontando para a URL do seu backend (ex.: `https://cadastro-api.onrender.com`) e clique em **Redeploy**.

> O CORS do backend já permite automaticamente domínios `https://*.vercel.app` (customizável pela variável de ambiente `CORS_ALLOWED_ORIGINS`).

## Endpoints da API

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| `GET` | `/api/clientes` | Lista todos os clientes (suporta `?busca=termo`) |
| `GET` | `/api/clientes/{id}` | Busca um cliente pelo ID |
| `POST` | `/api/clientes` | Cadastra um novo cliente |
| `PUT` | `/api/clientes/{id}` | Atualiza os dados de um cliente |
| `DELETE` | `/api/clientes/{id}` | Remove um cliente |

## Testes

```bash
cd backend
mvn test
```
