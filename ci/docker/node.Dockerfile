# Imagem de desenvolvimento (dev server do Vite).
FROM node:26.13.0-trixie-slim

# O container roda com o UID/GID do host; HOME e cache do Yarn precisam ser graváveis por qualquer usuário.
ENV HOME=/tmp/home \
    HUSKY=0 \
    YARN_CACHE_FOLDER=/tmp/home/.yarn-cache \
    npm_config_update_notifier=false

# A imagem do Node 26 não traz mais o Yarn: instalamos a mesma versão usada no lasa-web.
RUN npm install -g yarn@1.22.22

# Os diretórios de node_modules nascem graváveis para que os volumes nomeados herdem a permissão.
RUN mkdir -p /tmp/home/.yarn-cache /workspace/node_modules \
    && chmod -R 0777 /tmp/home /workspace

WORKDIR /workspace
