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

mkdir -p /workspace/output

echo ">> Preparando certificado de debug persistente"
mkdir -p "$HOME/.android"
if [ ! -f /workspace/output/android-debug.keystore ]; then
  keytool -genkeypair -v -noprompt \
    -keystore /workspace/output/android-debug.keystore \
    -storepass android \
    -alias AndroidDebugKey \
    -keypass android \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US"
fi
cp /workspace/output/android-debug.keystore "$HOME/.android/debug.keystore"

echo ">> Gradle signingReport"
cd android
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
