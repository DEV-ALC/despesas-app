---
name: subir-versao
description: Increment the Android app version, build the APK locally with make apk, commit the release changes, and publish the APK to GitHub Releases. Use when the user asks to release an app version.
---

# Subir versão Android

Use esta skill quando o usuário pedir uma nova release. O app web não tem versão independente: alterações compartilhadas em `src/` entram no APK. Antes de gerar uma release, classifique as alterações desde a release Android mais recente como Android, web ou ambas. Se não houver alteração que afete o APK, não gere release Android.

## Preparar e compilar

1. Confirme que está no repositório `DEV-ALC/despesas-app`, na branch `main`, com `origin` apontando para esse repositório. Confirme também que `gh auth status` está autenticado e que Docker e `make` estão disponíveis. A release é publicada no repositório público.
2. Leia `git status` e o diff completo. Preserve alterações do usuário. Inclua no commit apenas as alterações intencionais para esta entrega e os arquivos de versão; se houver alterações alheias ou ambíguas que não possam ser separadas com segurança, pare e relate quais são.
3. Busque tags remotas e inspecione as mudanças desde a tag Android mais recente. Confirme que `android/app/build.gradle` e `public/version.json` começam sincronizados e que o próximo `versionCode` será maior que os releases existentes.
4. Execute `yarn version:android`. O script aumenta o `versionCode` e atualiza `android/app/build.gradle` e `public/version.json`; mantém o `versionName` atual. Inspecione o diff e confirme que ambos os arquivos ficaram sincronizados.
5. Execute `git diff --check` e `make apk` a partir da raiz do repositório. O artefato esperado é `output/despesas-app-debug.apk`. O build local usa a keystore existente em `output/android-debug.keystore`; nunca gere nem substitua essa chave. Se a keystore faltar, o build deve parar. Não inclua arquivos de `output/` no commit.
6. Confirme que o APK existe e não está vazio. Confirme também que `output/android-debug-sha1.txt` corresponde à impressão digital já registrada no Firebase (`DF:8E:3E:20:3B:B3:42:7C:71:5F:9E:B5:22:BB:FF:58:FD:2F:51:E9`). Se o build ou a verificação falhar, não publique.

## Commit e publicação

1. Faça um commit convencional contendo as alterações desta entrega e a atualização de versão. Use a mensagem `chore: release android <versionName> (<versionCode>)`. Confira o commit e a branch antes de prosseguir.
2. Envie o commit para `origin/main`. Não use force push.
3. Aguarde e consulte `https://despesas.dev-alc.com.br/version.json` até `versao-app` e `versionCode` corresponderem aos arquivos versionados. Se o site não atualizar ou retornar erro, pare antes de publicar a release e informe o estado observado.
3. Use a tag `android-v<versionCode>`. Se já existir tag ou release com esse nome, pare sem sobrescrever. Publique o APK já compilado, sem recompilar no GitHub:

   ```bash
   gh release create android-v<versionCode> ./output/despesas-app-debug.apk \
     --target main \
     --title "Despesas & Finanças <versionName> (android-v<versionCode>)" \
     --generate-notes
   ```

4. Consulte `gh release view android-v<versionCode>` e confirme que `despesas-app-debug.apk` está anexado. Informe a versão, o commit e o link da release.

## Chave e configuração

`make apk` usa a keystore persistente `output/android-debug.keystore` e falha se ela não estiver presente. Ela deve continuar sendo a chave cujo SHA-1 está registrado no Firebase; não crie outra keystore nem publique a chave ou seu conteúdo Base64. O APK é compilado localmente com a configuração Firebase do projeto. Não são necessárias Actions Variables ou Secrets para esta publicação.

Não altere visibilidade do repositório, Firebase, credenciais ou dados de usuários durante uma release.