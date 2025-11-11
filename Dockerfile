# Étape de construction
FROM node:18-alpine AS builder
WORKDIR /app

# Installation des dépendances système nécessaires
RUN apk add --no-cache python3 make g++

# Configurer npm pour une meilleure gestion des erreurs réseau
RUN npm config set fetch-retries 5
RUN npm config set fetch-retry-mintimeout 20000
RUN npm config set fetch-retry-maxtimeout 120000

# Copie des fichiers de configuration
COPY package.json package-lock.json .npmrc ./

# Installation des dépendances avec npm ci
RUN npm ci

# Installation des packages natifs manquants pour Alpine Linux
RUN npm install @tailwindcss/oxide-linux-x64-musl lightningcss-linux-x64-musl @next/swc-linux-x64-musl --save-optional || true

# Copie du schéma Prisma
COPY prisma ./prisma/

# Installation de Prisma
RUN npm install prisma

# Génération du client Prisma
RUN npx prisma generate

# Copie du reste du code source
COPY . .

# Définir les variables d'environnement pour la construction
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/auto_db"
ENV NEXT_TELEMETRY_DISABLED=1
ENV npm_config_user_agent="npm"

# Construction de l'application avec npm
RUN npm run build

# Étape d'exécution
FROM node:18-alpine
WORKDIR /app

ENV NODE_ENV=production

# Copie des fichiers nécessaires depuis le builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Copie des fichiers nécessaires pour Prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Copie des dépendances nécessaires
COPY --from=builder /app/package.json ./

# Installation des dépendances de production uniquement
RUN npm install --production

# Exposition du port
EXPOSE 3000

# Variables d'environnement
ENV PORT=3000
ENV NODE_ENV=production
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/auto_db"
ENV USER_SERVICE_URL="http://user_service:8000"

# Commande de démarrage
CMD ["node", "server.js"]
# Note: server.js est généré automatiquement par Next.js dans .next/standalone/
