# FireNPS - Sistema de Gestão de Net Promoter Score

Sistema completo de gestão de NPS desenvolvido como projeto acadêmico, com backend e frontend em TypeScript.

## 📋 Visão Geral

O FireNPS é uma plataforma que permite que empresas coletem, analisem e visualizem feedback de clientes através da metodologia NPS (Net Promoter Score).

## 🏗️ Arquitetura

O projeto está organizado em duas pastas principais:

```
firenps-project/
├── backend/          # API REST em Node.js + Express + TypeScript
├── frontend/         # Interface React + TypeScript + Vite
└── database.sql      # Script de criação do banco de dados PostgreSQL
```

## 🚀 Tecnologias

### Backend
- **Node.js** com **TypeScript**
- **Express** - Framework web
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **pg** - Cliente PostgreSQL

### Frontend
- **React 18** com **TypeScript**
- **Vite** - Build tool
- **React Router** - Roteamento
- **Axios** - Cliente HTTP

## 📦 Instalação e Configuração

### 1. Pré-requisitos

- Node.js 18+ instalado
- PostgreSQL 12+ instalado e rodando
- npm ou yarn

### 2. Configurar o Banco de Dados

Execute o script SQL para criar as tabelas:

```bash
psql -U postgres -d seu_banco -f database.sql
```

Ou crie um novo banco de dados:

```bash
createdb firenps
psql -U postgres -d firenps -f database.sql
```

### 3. Configurar o Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=firenps
DB_USER=postgres
DB_PASSWORD=sua_senha
JWT_SECRET=sua_chave_secreta_jwt
```

Compilar e iniciar o backend:

```bash
npm run build
npm start
```

Ou em modo de desenvolvimento:

```bash
npm run dev
```

### 4. Configurar o Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Edite o arquivo `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Iniciar o frontend:

```bash
npm run dev
```

O frontend estará disponível em `http://localhost:5173`

## 👥 Funcionalidades

### Para Clientes
- ✅ Registro e login no sistema
- ✅ Importação de contatos (individual ou em lote)
- ✅ Visualização do dashboard com métricas NPS
- ✅ Indicador visual de NPS (score e classificação)
- ✅ Breakdown de respostas (promotores, neutros, detratores)

### Para Administradores
- ✅ Login com conta administrativa
- ✅ Listagem de todos os contatos
- ✅ Listagem de contatos pendentes de avaliação
- ✅ Registro de pontuação NPS (0-10)
- ✅ Registro de feedback textual
- ✅ Registro de região e estado
- ✅ Visualização de todas as pesquisas

## 📊 Metodologia NPS

### Classificação das Respostas
- **Promotores (9-10)**: Clientes leais e entusiastas
- **Neutros (7-8)**: Clientes satisfeitos mas não entusiastas
- **Detratores (0-6)**: Clientes insatisfeitos

### Fórmula de Cálculo
```
NPS = % Promotores - % Detratores
```

### Interpretação dos Resultados
- **Excelente (75 a 100)**: Altíssima lealdade de clientes
- **Muito Bom (50 a 74)**: Boa reputação e clientes satisfeitos
- **Razoável (0 a 49)**: Espaço significativo para melhorias
- **Crítico (-100 a -1)**: Necessidade urgente de ações corretivas

## 🔐 Autenticação

O sistema utiliza JWT (JSON Web Tokens) para autenticação. Existem dois tipos de usuários:

- **admin**: Acesso ao painel administrativo para avaliar contatos
- **client**: Acesso ao painel do cliente para gerenciar contatos e visualizar métricas

### Usuários de Exemplo

Após executar o script SQL, você terá:

- **Admin**: email: `admin@firenps.com`, senha: `admin123`
- **Cliente**: email: `cliente@exemplo.com`, senha: `cliente123`

## 📡 API Endpoints

### Autenticação
- `POST /api/auth/registrar` - Registrar novo usuário
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/perfil` - Obter perfil do usuário autenticado

### Contatos (Cliente)
- `POST /api/contatos` - Criar contato
- `POST /api/contatos/lote` - Criar múltiplos contatos
- `GET /api/contatos/meus` - Listar meus contatos
- `PUT /api/contatos/:id` - Atualizar contato
- `DELETE /api/contatos/:id` - Deletar contato

### Contatos (Admin)
- `GET /api/contatos/todos` - Listar todos os contatos
- `GET /api/contatos/pendentes` - Listar contatos sem pesquisa

### Pesquisas NPS (Admin)
- `POST /api/pesquisas` - Criar pesquisa NPS
- `GET /api/pesquisas/todas` - Listar todas as pesquisas
- `DELETE /api/pesquisas/:id` - Deletar pesquisa

### Pesquisas NPS (Cliente)
- `GET /api/pesquisas/minhas` - Listar minhas pesquisas
- `GET /api/pesquisas/metricas` - Obter minhas métricas NPS

## 🗄️ Estrutura do Banco de Dados

### Tabela: perfis
Armazena informações dos usuários cadastrados.
- `id` (UUID): Identificador único
- `nome_completo` (TEXT): Nome completo
- `email` (TEXT): Email único
- `senha` (TEXT): Senha em texto simples
- `tipo_usuario` (VARCHAR): 'admin' ou 'client'
- `empresa` (TEXT): Nome da empresa (opcional)
- `segmento_negocio` (TEXT): Segmento de atuação (opcional)
- `criado_em` (TIMESTAMP): Data de criação
- `atualizado_em` (TIMESTAMP): Data de atualização

### Tabela: contatos
Armazena os contatos cadastrados pelos clientes.
- `id` (UUID): Identificador único
- `cliente_id` (UUID): Referência ao cliente
- `nome` (TEXT): Nome do contato
- `email` (TEXT): Email do contato
- `telefone` (TEXT): Telefone do contato
- `criado_em` (TIMESTAMP): Data de cadastro

### Tabela: pesquisas_nps
Registra as avaliações NPS realizadas.
- `id` (UUID): Identificador único
- `contato_id` (UUID): Referência ao contato
- `cliente_id` (UUID): Referência ao cliente
- `pontuacao` (INTEGER): Nota de 0 a 10
- `feedback` (TEXT): Comentário (opcional)
- `regiao` (TEXT): Região geográfica (opcional)
- `estado` (VARCHAR): Estado brasileiro (opcional)
- `analisado_por` (UUID): Admin que fez a análise
- `analisado_em` (TIMESTAMP): Data da análise
- `criado_em` (TIMESTAMP): Data de criação

## 🛠️ Scripts Disponíveis

### Backend
```bash
npm run dev      # Modo desenvolvimento com hot reload
npm run build    # Compilar TypeScript
npm start        # Iniciar em produção
```

### Frontend
```bash
npm run dev      # Modo desenvolvimento
npm run build    # Compilar para produção
npm run preview  # Visualizar build de produção
```

## 📝 Notas Importantes

1. **Senha em Texto Simples**: Conforme solicitado, as senhas são armazenadas em texto simples. **Isso não é recomendado para ambientes de produção**. Em um sistema real, use bcrypt ou similar para hash de senhas.

2. **Tipo de Usuário**: A coluna `tipo_usuario` foi adicionada à tabela `perfis` para diferenciar entre administradores e clientes.

3. **Autenticação JWT**: O token JWT expira em 24 horas por padrão.

4. **CORS**: O backend está configurado para aceitar requisições de qualquer origem. Em produção, configure adequadamente.

## 🐛 Troubleshooting

### Erro de conexão com o banco de dados
Verifique se o PostgreSQL está rodando e se as credenciais no `.env` estão corretas.

### Erro de CORS
Certifique-se de que a URL da API no frontend (`VITE_API_URL`) está correta.

### Porta já em uso
Se a porta 3000 ou 5173 já estiver em uso, altere no arquivo `.env` ou nas configurações do Vite.

## 📄 Licença

Projeto acadêmico - FireNPS

## 👨‍💻 Desenvolvimento

Este projeto foi desenvolvido como trabalho acadêmico seguindo as especificações fornecidas.
