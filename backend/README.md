# FireNPS Backend

Backend do sistema FireNPS desenvolvido em TypeScript com Node.js e Express.

## Tecnologias

- **Node.js** com **TypeScript**
- **Express** - Framework web
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **pg** - Cliente PostgreSQL

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações do banco de dados e JWT.

3. Execute o script SQL fornecido para criar as tabelas no PostgreSQL.

## Scripts

- `npm run dev` - Inicia o servidor em modo de desenvolvimento com hot reload
- `npm run build` - Compila o TypeScript para JavaScript
- `npm start` - Inicia o servidor em produção (após build)

## Estrutura de Pastas

```
src/
├── config/         # Configurações (banco de dados)
├── controllers/    # Controladores das rotas
├── middleware/     # Middlewares (autenticação)
├── models/         # Modelos de dados
├── routes/         # Definição das rotas
├── types/          # Tipos TypeScript
└── index.ts        # Arquivo principal
```

## API Endpoints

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
- `GET /api/pesquisas/metricas/:cliente_id` - Métricas de um cliente
- `DELETE /api/pesquisas/:id` - Deletar pesquisa

### Pesquisas NPS (Cliente)
- `GET /api/pesquisas/minhas` - Listar minhas pesquisas
- `GET /api/pesquisas/metricas` - Obter minhas métricas NPS

## Autenticação

Todas as rotas protegidas requerem um token JWT no header:
```
Authorization: Bearer <token>
```

## Licença

Projeto acadêmico - FireNPS
