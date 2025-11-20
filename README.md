# Sistema de Gestão de Conhecimento

Sistema web desenvolvido em Next.js para extração, processamento e consulta de conteúdo de páginas da internet através de RAG (Retrieval-Augmented Generation).

## Funcionalidades Principais

### Processamento de Links

O sistema permite que usuários enviem links de páginas da internet. O fluxo de processamento funciona da seguinte forma:

1. **Envio de Link**: O usuário fornece uma URL através da interface web
2. **Extração de Conteúdo**: O sistema acessa automaticamente a página do link e extrai as informações relevantes
3. **Geração de Resumo**: O conteúdo extraído é processado e um resumo é gerado automaticamente
4. **Alimentação do RAG**: As informações extraídas são processadas e armazenadas em um sistema RAG (Retrieval-Augmented Generation)
5. **Chat Interativo**: Uma vez processado, o conteúdo fica disponível através de um chat onde o usuário pode fazer perguntas sobre o material extraído

### Chat RAG

Após o processamento do link, o sistema disponibiliza um chat interativo que utiliza o RAG para responder perguntas do usuário sobre o conteúdo extraído. O chat mantém histórico de conversas, permite consultas contextuais e fornece métricas de uso (tokens de entrada e saída).

## Arquitetura e Padrões de Projeto

O projeto implementa diversos padrões de projeto e boas práticas de desenvolvimento:

### Context API Pattern

Gerenciamento de estado global através do React Context API, utilizado principalmente para autenticação (`AuthContext`). Este padrão centraliza o estado de autenticação, tokens de acesso e funções relacionadas, disponibilizando-os para toda a aplicação.

### Provider Pattern

Implementação do padrão Provider através do `AuthProvider`, que envolve a aplicação e fornece serviços de autenticação, renovação de tokens e requisições autenticadas para componentes filhos.

### Custom Hooks Pattern

Lógica de negócio reutilizável encapsulada em hooks customizados:
- `useWebLinks`: Gerencia o ciclo de vida dos links, incluindo criação, listagem, busca e deleção
- `useAuth`: Hook para acessar o contexto de autenticação de forma segura
- `useMobile`: Hook utilitário para detecção de dispositivos móveis

### Protected Route Pattern

Componente `ProtectedRoute` que atua como guarda de rota, protegendo páginas que requerem autenticação. Redireciona usuários não autenticados para a página de login.

### Component Composition Pattern

Arquitetura baseada em componentes reutilizáveis e composáveis. Componentes UI primitivos (botões, inputs, cards, etc.) são combinados para criar interfaces complexas, seguindo o princípio de composição sobre herança.

### Error Handling Pattern

Tratamento centralizado de erros através do módulo `error-handler.ts`, que padroniza o tratamento de respostas de erro da API e fornece mensagens de erro consistentes para o usuário.

### Optimistic Updates Pattern

Implementação de atualizações otimistas na interface, onde mudanças são aplicadas imediatamente na UI antes da confirmação do servidor. Em caso de falha, o estado é revertido automaticamente, proporcionando melhor experiência do usuário.

### Polling Pattern

Sistema de polling inteligente que atualiza automaticamente a lista de links em processamento. O polling é pausado quando a aba do navegador não está visível (usando Visibility API) e reiniciado quando o usuário retorna, otimizando o uso de recursos.

### Repository Pattern (implícito)

Abstração da camada de acesso a dados através de hooks customizados, separando a lógica de negócio da implementação de chamadas à API.

## Tecnologias Utilizadas

- **Next.js 15**: Framework React com App Router
- **React 19**: Biblioteca para construção de interfaces
- **TypeScript**: Tipagem estática
- **Tailwind CSS**: Framework de estilização
- **Radix UI**: Componentes acessíveis e não estilizados
- **TanStack Table**: Tabelas de dados avançadas
- **Sonner**: Sistema de notificações toast
- **Tabler Icons**: Biblioteca de ícones

## Estrutura do Projeto

```
src/
├── app/                    # Rotas e páginas (App Router)
│   ├── dashboard/         # Dashboard principal
│   ├── links/             # Páginas de links
│   ├── login/             # Página de login
│   └── registro/          # Página de registro
├── components/            # Componentes React
│   ├── ui/               # Componentes UI primitivos
│   ├── rag-chat.tsx      # Componente de chat RAG
│   ├── add-weblink-modal.tsx  # Modal para adicionar links
│   └── protected-route.tsx    # Componente de rota protegida
├── contexts/              # Contextos React
│   └── auth-context.tsx   # Contexto de autenticação
├── hooks/                # Custom hooks
│   ├── use-weblinks.ts   # Hook para gerenciar links
│   └── use-mobile.ts     # Hook utilitário
└── lib/                  # Utilitários
    ├── error-handler.ts  # Tratamento de erros
    └── utils.ts          # Funções utilitárias
```

## Configuração e Execução

### Pré-requisitos

- Node.js 18+ 
- npm, yarn, pnpm ou bun

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em [http://localhost:3000](http://localhost:3000)

### Build de Produção

```bash
npm run build
npm start
```

### Variáveis de Ambiente

Configure as variáveis de ambiente necessárias. Consulte o arquivo `env.example` para referência.

## Funcionalidades Técnicas

- Autenticação com JWT e refresh tokens
- Renovação automática de tokens expirados
- Persistência de estado no localStorage
- Responsividade mobile-first
- Acessibilidade (ARIA labels, navegação por teclado)
- Tratamento de erros robusto
- Loading states e feedback visual
- Busca e filtragem de links
- Paginação de resultados
- Atualização em tempo real de links em processamento
