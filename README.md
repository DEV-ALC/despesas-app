# despesas

App Android (React + TypeScript + MUI + Capacitor)

## Gerar o APK

Só é preciso ter Docker (e `make`).

```bash
make apk
```

O APK sai em `./output/despesas-app-debug.apk`. O primeiro build demora mais (baixa o Android SDK e
o Gradle); os seguintes usam cache.

Para gerar o APK otimizado, use o mesmo certificado persistente exigido por `make apk`
(`./output/android-debug.keystore`):

```bash
make apk-prod
```

O APK assinado sai em `./output/despesas-app-release.apk`. O release usa minificação e remoção de
recursos Android não utilizados e mantém a mesma assinatura do APK atual.

## Instalar no celular

1. Copie o APK para o celular (cabo USB, Google Drive, e-mail...).
2. Abra o arquivo no Android e permita "instalar apps desconhecidos" para o app usado na abertura.
3. Instale e abra o ** despesas**.

## Ver no navegador (opcional)

```bash
make dev   # https://<IP-da-máquina>:5173
make down
```

## Configuração do fork

Copie `.env.example` para `.env.local` e preencha as variáveis do Firebase e as URLs públicas do
seu app. `VITE_WEB_APP_URL` é a página web, `VITE_APP_DOWNLOAD_URL` é o APK anexado à release e
`VITE_APP_VERSION_URL` é o endereço completo do endpoint `version.json`. `VITE_CLARITY_PROJECT_ID`
habilita o Clarity web; `VITE_CLARITY_ANDROID_PROJECT_ID` recebe o ID de um projeto Mobile separado
para habilitar a integração nativa Android. Essas variáveis Vite são incorporadas ao bundle; não
coloque segredos nelas.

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

- A tela pública de download fica em `${VITE_WEB_APP_URL}/baixar`.
- A versão instalada compara seu `versionCode` com o endereço completo configurado em `VITE_APP_VERSION_URL`.
- Para publicar, a skill `.agents/skills/subir-versao/SKILL.md` incrementa a versão, executa `make apk-prod`, faz commit das alterações e publica `output/despesas-app-release.apk` em GitHub Releases usando `gh`.
- O build local reutiliza `output/android-debug.keystore`, cuja SHA-1 já está cadastrada no Firebase. O build para se a chave estiver ausente; não gere outra. Esta publicação não exige Actions Variables nem Secrets.
