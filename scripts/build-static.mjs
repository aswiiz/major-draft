/**
 * Builds the demo as one self-contained index.html that opens by double-click.
 *
 * `vite build` normally emits ES modules in a separate assets/ folder; browsers
 * refuse to load those over file://. This script builds with relative paths and
 * hash routing, then inlines the CSS and the single JS chunk into index.html,
 * where an inline module runs without any network request.
 *
 * Usage: npm run build:static  →  dist-static/index.html
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'dist-static'

execFileSync('npx', ['vite', 'build', '--base', './', '--outDir', OUT], {
  stdio: 'inherit',
  env: { ...process.env, VITE_HASH_ROUTER: 'true' },
})

const assetsDir = join(OUT, 'assets')
const file = (name) => readFileSync(join(assetsDir, name), 'utf8')
const available = readdirSync(assetsDir)

let html = readFileSync(join(OUT, 'index.html'), 'utf8')

html = html.replace(/<link[^>]*href="\.\/assets\/([^"]+\.css)"[^>]*>/g, (_, name) => {
  if (!available.includes(name)) throw new Error(`missing asset ${name}`)
  return `<style>\n${file(name)}\n</style>`
})

html = html.replace(/<script[^>]*src="\.\/assets\/([^"]+\.js)"[^>]*><\/script>/g, (_, name) => {
  if (!available.includes(name)) throw new Error(`missing asset ${name}`)
  const js = file(name).replace(/<\/script>/gi, '<\\/script>')
  return `<script type="module">\n${js}\n</script>`
})

html = html.replace(/<link[^>]*rel="modulepreload"[^>]*>\s*/g, '')

if (/src="\.\/assets\/|href="\.\/assets\//.test(html)) {
  throw new Error('index.html still references external assets')
}

writeFileSync(join(OUT, 'index.html'), html)
rmSync(assetsDir, { recursive: true, force: true })

console.log(`\nSingle-file build ready: ${OUT}/index.html (${Math.round(html.length / 1024)} KB)`)
