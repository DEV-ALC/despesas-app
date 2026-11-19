import { execSync } from 'node:child_process'

if (process.env.CI || process.env.HUSKY === '0') {
  process.exit(0)
}

try {
  execSync('husky', { stdio: 'inherit' })
  if (process.platform !== 'win32') {
    execSync('chmod +x ./.husky/* ./.husky/scripts/*', { stdio: 'inherit' })
  }
} catch {
  // Ignore husky errors if .git is absent or on windows
}
