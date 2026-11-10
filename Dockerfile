# Etapa de compilación
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vacía = la API está en el mismo dominio (/api), que es como corre en producción. En local se pasa la URL completa.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Producción: Caddy sirve la web compilada y hace proxy de /api al backend (el Caddyfile vive en nutrisaas-infra).
FROM caddy:2.11.9-alpine AS produccion
# Parches de seguridad de Alpine publicados después de la imagen base.
RUN apk upgrade --no-cache
COPY --from=build /app/dist /srv
EXPOSE 80 443

# Local y pruebas: nginx. Es el destino por omisión (la última etapa).
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
