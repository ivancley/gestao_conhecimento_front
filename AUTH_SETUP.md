# Sistema de Autenticação - BNA

## 📋 Resumo

Sistema completo de autenticação implementado com:
- **Login** em `/login`
- **Cadastro** em `/registro`
- **Dashboard protegido** em `/`
- Context API para gerenciamento de estado
- Toast notifications com Sonner
- Proteção de rotas automática

---

## 🚀 Como Usar

### 1. Configurar a URL da API

Crie um arquivo `.env.local` na raiz do projeto:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. Instalar dependências (se necessário)

```bash
npm install
```

### 3. Rodar o projeto

```bash
npm run dev
```

### 4. Acessar as páginas

- **Login**: http://localhost:3000/login
- **Cadastro**: http://localhost:3000/registro
- **Dashboard**: http://localhost:3000 (requer login)

---

## 📁 Estrutura de Arquivos Criados

```
src/
├── contexts/
│   └── auth-context.tsx          # Context de autenticação
├── components/
│   ├── login-form.tsx             # Formulário de login
│   ├── register-form.tsx          # Formulário de cadastro
│   ├── protected-route.tsx        # HOC para proteger rotas
│   ├── nav-user.tsx               # Menu do usuário (adaptado)
│   └── app-sidebar.tsx            # Sidebar (adaptado)
└── app/
    ├── login/
    │   └── page.tsx               # Página de login
    └── registro/
        └── page.tsx               # Página de cadastro
```

---

## 🔑 Funcionalidades

### Context de Autenticação (`useAuth`)

O hook `useAuth` fornece:

```typescript
const {
  user,              // Dados do usuário logado
  accessToken,       // Token de acesso
  refreshToken,      // Token de refresh
  login,             // Função para fazer login
  register,          // Função para registrar
  logout,            // Função para sair
  isAuthenticated,   // Boolean indicando se está autenticado
  isLoading,         // Boolean indicando carregamento
} = useAuth()
```

### Endpoints Utilizados

1. **Login**: `POST /api/v1/conta/login`
   ```json
   {
     "email": "usuario@email.com",
     "senha": "senha123"
   }
   ```

2. **Registro**: `POST /api/v1/conta/registro`
   ```json
   {
     "nome": "Nome Completo",
     "email": "usuario@email.com",
     "senha": "senha123"
   }
   ```

3. **Perfil**: `GET /api/v1/conta/perfil`
   - Headers: `Authorization: Bearer {accessToken}`

---

## 💾 Armazenamento

Os seguintes dados são salvos no `localStorage`:

- `accessToken` - Token JWT de acesso
- `refreshToken` - Token JWT de refresh
- `user` - Dados do usuário (JSON)

---

## 🔒 Proteção de Rotas

Para proteger uma página, envolva o conteúdo com `<ProtectedRoute>`:

```tsx
import { ProtectedRoute } from "@/components/protected-route"

export default function MinhaPage() {
  return (
    <ProtectedRoute>
      <div>Conteúdo protegido</div>
    </ProtectedRoute>
  )
}
```

---

## 🎨 Componentes de UI

### Login e Registro

Ambos os formulários incluem:
- ✅ Toggle para mostrar/ocultar senha
- ✅ Loading state durante submissão
- ✅ Links entre login e cadastro
- ✅ Validação HTML5 básica
- ✅ Feedback visual com toast

### Sidebar

A sidebar agora mostra:
- Nome do usuário logado
- Email do usuário
- Avatar com iniciais
- Botão de logout funcional

---

## 🔄 Fluxo de Autenticação

1. **Usuário não logado** → Redireciona para `/login`
2. **Login bem-sucedido** → Busca perfil → Salva dados → Redireciona para `/`
3. **Registro bem-sucedido** → Redireciona para `/login`
4. **Logout** → Limpa dados → Redireciona para `/login`

---

## 🛠️ Como Estender

### Adicionar mais dados do usuário

Edite a interface `User` em `auth-context.tsx`:

```typescript
interface User {
  id: string
  nome: string
  email: string
  created_at: string
  updated_at: string
  // Adicione mais campos aqui
  telefone?: string
  avatar_url?: string
}
```

### Usar em outros componentes

```tsx
"use client"

import { useAuth } from "@/contexts/auth-context"

export function MeuComponente() {
  const { user, logout } = useAuth()
  
  return (
    <div>
      <p>Olá, {user?.nome}!</p>
      <button onClick={logout}>Sair</button>
    </div>
  )
}
```

### Fazer requisições autenticadas

```typescript
const { accessToken } = useAuth()

const response = await fetch(`${API_URL}/api/v1/usuarios`, {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  },
})
```

---

## 🐛 Troubleshooting

### Erro de CORS

Certifique-se de que o backend permite requisições do frontend:
```python
# FastAPI
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Token expirado

Implemente refresh token automático no `auth-context.tsx`:
```typescript
// Exemplo básico
const refreshAccessToken = async () => {
  const response = await fetch(`${API_URL}/api/v1/conta/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
  // Atualizar accessToken
}
```

---

## 📝 Notas Importantes

1. **Segurança**: Em produção, use HTTPS
2. **Tokens**: Considere implementar renovação automática de tokens
3. **Erros**: Tratamento de erros está configurado com toast notifications
4. **SSR**: Components que usam `useAuth` devem ter `"use client"` no topo

---

## ✅ Checklist de Implementação

- [x] Context de autenticação criado
- [x] Página de login funcional
- [x] Página de cadastro funcional
- [x] Proteção de rotas implementada
- [x] Toast notifications configuradas
- [x] Logout funcional
- [x] Dados do usuário na sidebar
- [x] Toggle de senha nos formulários
- [x] Redirecionamentos automáticos

---

## 🎯 Próximos Passos (Opcional)

- [ ] Implementar refresh token automático
- [ ] Adicionar página "Esqueci minha senha"
- [ ] Implementar validação de formulários (Zod + React Hook Form)
- [ ] Adicionar testes unitários
- [ ] Implementar SSO (Google, GitHub, etc.)
- [ ] Adicionar página de perfil do usuário

---

**Desenvolvido para BNA** 🚀

