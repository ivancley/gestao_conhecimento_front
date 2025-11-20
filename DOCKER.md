# Docker Setup para Coolify

Este projeto está configurado para ser executado em containers Docker e pode ser facilmente deployado no Coolify.

## Arquivos Docker

- `Dockerfile` - Configuração do container Next.js otimizada
- `docker-compose.yml` - Orquestração dos serviços
- `.dockerignore` - Arquivos ignorados no build
- `env.example` - Exemplo de variáveis de ambiente

## Configuração para Coolify

### 1. Variáveis de Ambiente

Configure as seguintes variáveis no Coolify:

```bash
NEXT_PUBLIC_API_URL=https://bna-back.solucoesemti.com
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
```

### 2. Build Settings

- **Build Command**: `npm run build`
- **Start Command**: `npm start`
- **Port**: `3000`

### 3. Solução para Erro de Build

Se você encontrar o erro "npm run build did not complete successfully", use uma das seguintes soluções:

#### Opção A: Dockerfile Otimizado (Recomendado)
Use o `Dockerfile` principal que foi corrigido e testado.

#### Opção B: Dockerfile Simplificado
Se ainda houver problemas, renomeie `Dockerfile.simple` para `Dockerfile`:

```bash
mv Dockerfile.simple Dockerfile
```

Este Dockerfile simplificado:
- Instala todas as dependências (incluindo devDependencies)
- Usa `npm start` ao invés de `node server.js`
- É mais compatível com diferentes ambientes

### 3. Deploy Options

#### Opção 1: Usando Docker Compose (Recomendado)
- Use o arquivo `docker-compose.yml` diretamente
- Configure as variáveis de ambiente no Coolify
- O Coolify irá gerenciar o container automaticamente

#### Opção 2: Usando Dockerfile
- Use o `Dockerfile` diretamente
- Configure as variáveis de ambiente
- Porta: 3000

## Build Local (para teste)

```bash
# Build da imagem
docker build -t bna-frontend .

# Executar localmente
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:8000 \
  bna-frontend
```

## Docker Compose Local

```bash
# Copiar arquivo de ambiente
cp env.example .env.local

# Editar variáveis conforme necessário
# NEXT_PUBLIC_API_URL=http://localhost:8000

# Executar
docker-compose up -d
```

## Características do Setup

- ✅ **Multi-stage build** para otimização
- ✅ **Standalone output** do Next.js para menor tamanho
- ✅ **Health check** configurado
- ✅ **Labels Traefik** para proxy reverso
- ✅ **Usuário não-root** para segurança
- ✅ **Cache otimizado** para builds mais rápidos

## Troubleshooting

### Build falha
- Verifique se todas as dependências estão no `package.json`
- Confirme se o `next.config.ts` tem `output: 'standalone'`

### Container não inicia
- Verifique as variáveis de ambiente
- Confirme se a porta 3000 está disponível
- Verifique os logs: `docker logs <container-name>`

### API não conecta
- Confirme se `NEXT_PUBLIC_API_URL` está correto
- Verifique se a API está acessível do container
- Teste conectividade: `docker exec <container> wget -O- <API_URL>`
