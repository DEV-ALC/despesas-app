#!/bin/sh
set -eu

cd /workspace

marker="node_modules/.despesas-app-deps-hash"
hash="$(
  {
    sha256sum package.json yarn.lock
    node --version
    yarn --version
  } | sha256sum | cut -d ' ' -f 1
)"

if [ -f "$marker" ] && [ "$(cat "$marker")" = "$hash" ]; then
  echo ">> Dependências já instaladas; pulando yarn install"
  exit 0
fi

echo ">> Instalando/atualizando dependências"
yarn install --frozen-lockfile --prefer-offline
printf '%s\n' "$hash" > "$marker"
