# despesas

App Android (React + TypeScript + MUI + Capacitor)

## Gerar o APK

Só é preciso ter Docker (e `make`).

```bash
make apk
```

O APK sai em `./output/despesas-app-debug.apk`. O primeiro build demora mais (baixa o Android SDK e
o Gradle); os seguintes usam cache.

## Instalar no celular

1. Copie o APK para o celular (cabo USB, Google Drive, e-mail...).
2. Abra o arquivo no Android e permita "instalar apps desconhecidos" para o app usado na abertura.
3. Instale e abra o ** despesas**.

## Ver no navegador (opcional)

```bash
make dev   # https://<IP-da-máquina>:5173
make down
```

## Estrutura

```
src/
├── app/                # rotas: cada page.tsx só chama a página do módulo (router.tsx liga as rotas)
├── modules/<modulo>/   # components, consts, enums, models, pages
├── shared/             # components, consts, enums, models, utils
├── themes/             # tema MUI
└── main.tsx
ci/docker/              # docker-compose.yaml, Dockerfiles e script de build do APK
```

Como o app é Vite + React Router (e não Next.js), as rotas não são criadas pelas pastas
automaticamente: `src/app/router.tsx` aponta cada caminho para o `page.tsx` correspondente.

## Versões

Node 26.13.0 (LTS), JDK 21, Android SDK 36, Capacitor 8.6, React 19.3, MUI 9.5, Vite 8.3,
TypeScript 6.0.

## Distribuição Android

- A tela pública de download fica em `https://despesas.dev-alc.com.br/baixar`.
- A versão instalada compara seu `versionCode` com `https://despesas.dev-alc.com.br/version.json`.
- Para publicar, a skill `.agents/skills/subir-versao/SKILL.md` incrementa a versão, executa `make apk`, faz commit das alterações e publica `output/despesas-app-debug.apk` em GitHub Releases usando `gh`.
- O build local reutiliza `output/android-debug.keystore`, cuja SHA-1 já está cadastrada no Firebase. O build para se a chave estiver ausente; não gere outra. Esta publicação não exige Actions Variables nem Secrets.
