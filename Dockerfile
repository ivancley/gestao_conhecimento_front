# Dockerfile mais robusto para Coolify
FROM node:20-alpine

# Instalar dependências do sistema necessárias
RUN apk add --no-cache libc6-compat wget

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de dependências
COPY package.json package-lock.json ./

# Instalar dependências (incluindo devDependencies)
RUN npm install --include=dev

# Copiar código fonte
COPY . .

# Configurar variáveis de ambiente
ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Build da aplicação
RUN npm run build

# Expor porta
EXPOSE 3000

# Comando para iniciar
CMD ["npm", "start"]
