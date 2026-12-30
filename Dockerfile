# syntax=docker/dockerfile:1
# Mağaza + admin paneli (statik build) ve backend'in önündeki tek giriş noktası (Caddy).
# Derleme: ../compose.yml (docker compose build). Çalıştırma: ../compose.yml (yerel), ../quadlet/ui.container (VPS).

FROM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
# package-lock.json yalnızca Windows'un native paketlerini içeriyor ve package.json ile uyumsuz; npm ci reddeder.
# npm install kilitli sürümleri korur, yalnızca bu platformun eksik native paketlerini (rolldown, lightningcss) ekler.
# Lock dosyası tüm platformlar için yeniden oluşturulursa burası tekrar 'npm ci' yapılabilir.
RUN --mount=type=cache,target=/root/.npm \
    npm install --no-audit --no-fund
COPY . .
RUN npm run build

FROM caddy:2.11-alpine
# Taban imaj yeniden yayımlanana kadar çıkan Alpine güvenlik yamaları.
RUN apk upgrade --no-cache
# Verilmezse yalnızca HTTP dinlenir: mağaza :80, yönetim paneli :81, API :8080.
ENV SITE_ADDRESS=:80 ADMIN_ADDRESS=:81 API_ADDRESS=:8080
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /src/dist /srv
