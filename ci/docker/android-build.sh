#!/usr/bin/env bash
# Gera o APK de debug: build do Vite, cap sync android, gradlew assembleDebug e cópia para ./output.
set -euo pipefail

cd /workspace

echo ">> Instalando dependências"
sh ./tools/install-deps-if-needed.sh

echo ">> Build do Vite"
yarn build

if [ ! -d android ]; then
  echo ">> Criando o projeto Android (primeira vez)"
  yarn cap add android
fi

echo ">> Capacitor sync android"
yarn cap sync android

echo ">> Gradle assembleDebug"
cd android
./gradlew assembleDebug --no-daemon --console=plain

mkdir -p /workspace/output
cp app/build/outputs/apk/debug/app-debug.apk /workspace/output/despesas-app-debug.apk
echo ">> APK gerado em ./output/despesas-app-debug.apk"
