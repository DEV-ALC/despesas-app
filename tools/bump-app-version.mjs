import { readFile, writeFile } from 'node:fs/promises'

const gradlePath = new URL('../android/app/build.gradle', import.meta.url)
const versionJsonPath = new URL('../public/version.json', import.meta.url)
const gradle = await readFile(gradlePath, 'utf8')
const versionJson = JSON.parse(await readFile(versionJsonPath, 'utf8'))

const codeMatch = gradle.match(/^\s*versionCode\s+(\d+)\s*$/m)
const nameMatch = gradle.match(/^\s*versionName\s+"([^"]+)"\s*$/m)

if (!codeMatch || !nameMatch) {
  throw new Error('Não foi possível ler versionCode/versionName de android/app/build.gradle.')
}

const currentCode = Number(codeMatch[1])
if (!Number.isInteger(versionJson.versionCode) || versionJson.versionCode !== currentCode) {
  throw new Error(
    `version.json (${versionJson.versionCode}) está fora de sincronia com Gradle (${currentCode}).`,
  )
}

const nextCode = currentCode + 1
if (nextCode > 2_100_000_000) {
  throw new Error('versionCode excederia o limite seguro suportado pelo Android.')
}

const versionName = nameMatch[1]
const nextGradle = gradle.replace(
  codeMatch[0],
  codeMatch[0].replace(codeMatch[1], String(nextCode)),
)
const nextVersionJson = `${JSON.stringify({ 'versao-app': versionName, versionCode: nextCode }, null, 2)}\n`

if (process.argv.includes('--dry-run')) {
  console.log(`Prévia da versão Android: ${versionName} (${currentCode} -> ${nextCode}).`)
  process.exit(0)
}

await writeFile(gradlePath, nextGradle)
await writeFile(versionJsonPath, nextVersionJson)

console.log(`Versão Android atualizada: ${versionName} (${currentCode} -> ${nextCode}).`)
