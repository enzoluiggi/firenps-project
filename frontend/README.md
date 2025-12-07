# FireNPS Frontend

Frontend do sistema FireNPS desenvolvido em React com TypeScript e Vite.

## Tecnologias

- **React 18** com **TypeScript**
- **Vite** - Build tool
- **React Router** - Roteamento
- **Axios** - Cliente HTTP
- **Context API** - Gerenciamento de estado

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com a URL da API backend.

## Scripts

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Compila o projeto para produção
- `npm run preview` - Visualiza o build de produção localmente

## Estrutura de Pastas

```
src/
├── components/     # Componentes reutilizáveis
├── contexts/       # Contextos React (AuthContext)
├── pages/          # Páginas da aplicação
├── services/       # Serviços de API
├── types/          # Tipos TypeScript
├── App.tsx         # Componente principal com rotas
└── main.tsx        # Ponto de entrada
```

## Funcionalidades

### Para Clientes
- Dashboard com métricas NPS
- Gestão de contatos
- Visualização de resultados

### Para Administradores
- Listagem de contatos pendentes
- Registro de pesquisas NPS
- Análise de feedback

## Autenticação

O sistema utiliza JWT para autenticação. O token é armazenado no localStorage e enviado automaticamente em todas as requisições através de um interceptor do Axios.

## Rotas

- `/login` - Página de login
- `/registrar` - Página de registro
- `/dashboard` - Redirecionamento baseado no tipo de usuário
- `/cliente/dashboard` - Dashboard do cliente
- `/contatos` - Gestão de contatos (cliente)
- `/admin/dashboard` - Dashboard do administrador

## Licença

Projeto acadêmico - FireNPS
