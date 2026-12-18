#!/usr/bin/env bash
# Gera o APK de debug: build do Vite, cap sync android, gradlew assembleDebug e cópia para ./output.
set -euo pipefail

BUILD_TYPE="${1:-debug}"
if [ "$BUILD_TYPE" != "debug" ] && [ "$BUILD_TYPE" != "release" ]; then
  echo "Uso: android-build.sh [debug|release]" >&2
  exit 2
fi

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

mkdir -p /workspace/output

echo ">> Preparando certificado de debug persistente"
mkdir -p "$HOME/.android"
if [ ! -f /workspace/output/android-debug.keystore ]; then
  echo "ERRO: output/android-debug.keystore não encontrado. Restaure a keystore original correspondente a android-debug-sha1.txt; não gere outra chave." >&2
  exit 1
fi
cp /workspace/output/android-debug.keystore "$HOME/.android/debug.keystore"

cd android

if [ "$BUILD_TYPE" = "release" ]; then
  echo ">> Gradle assembleRelease (APK otimizado e assinado)"
  ./gradlew assembleRelease --no-daemon --console=plain
  cp app/build/outputs/apk/release/app-release.apk /workspace/output/despesas-app-release.apk
  echo ">> APK release gerado em ./output/despesas-app-release.apk"
  exit 0
fi

echo ">> Gradle signingReport"
./gradlew signingReport --no-daemon --console=plain | tee /workspace/output/android-signing-report.txt

awk '/Variant: debug/ { debug = 1; next } /^Variant:/ { debug = 0 } debug && /SHA1:/ { sub(/^.*SHA1:[[:space:]]*/, ""); print; exit }' \
  /workspace/output/android-signing-report.txt > /workspace/output/android-debug-sha1.txt

if [ ! -s /workspace/output/android-debug-sha1.txt ]; then
  echo "ERROR: Could not extract debug SHA-1. See output/android-signing-report.txt" >&2
  exit 1
fi

echo ">> Debug SHA-1 saved to ./output/android-debug-sha1.txt"

echo ">> Gradle assembleDebug"
./gradlew assembleDebug --no-daemon --console=plain

cp app/build/outputs/apk/debug/app-debug.apk /workspace/output/despesas-app-debug.apk
echo ">> APK gerado em ./output/despesas-app-debug.apk"
