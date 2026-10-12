FROM node:20-trixie

ENV PNPM_HOME="/pnpm"

ENV PATH="$PNPM_HOME:$PATH"

# Patch OS-layer CVEs (imagemagick, glib, curl, libevent, ...) — 2026-10-12
RUN apt-get update && apt-get upgrade -y --no-install-recommends && rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm

# Native build tools required by @journeyapps/sqlcipher (SQLCipher C++ module)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./

COPY pnpm-workspace.yaml ./

RUN pnpm install

COPY . .

RUN sed -i 's/\r//' docker-entrypoint.sh && chmod +x docker-entrypoint.sh

CMD ["./docker-entrypoint.sh"]

LABEL org.opencontainers.image.source https://github.com/BlackHelio/fluxcord
