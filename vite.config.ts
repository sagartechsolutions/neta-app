import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Tells the service worker (public/sw.js) which files make up this build, so the app opens without network.
// "core" must all be saved before a new version takes over: the page and what it loads at start.
// "rest" is saved when possible: other screens' scripts and the fonts in use. Big optional parts (the PDF reader's
// worker, the OCR files in /ocr/) are saved only when first used.
function offlineShell(): Plugin {
  let outDir = 'dist'
  const files: string[] = []
  return {
    name: 'neta-offline-shell',
    apply: 'build',
    configResolved(c) { outDir = resolve(c.root, c.build.outDir) },
    generateBundle(_o, bundle) { files.push(...Object.keys(bundle)) },
    writeBundle() {
      const sw = resolve(outDir, 'sw.js'), html = resolve(outDir, 'index.html')
      if (!existsSync(sw) || !existsSync(html)) return
      const page = readFileSync(html, 'utf8')
      const started = [...page.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
      const core = [...new Set(['/', ...started, '/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png'])]
      const rest = [...new Set(files)]
        .filter((f) => f.startsWith('assets/') && (/\.(js|css)$/.test(f) ? !/pdf\.worker/.test(f) : /(latin|devanagari)[\w-]*\.woff2$/.test(f) && !/cyrillic|greek|vietnamese/.test(f)))
        .map((f) => '/' + f)
        .filter((u) => !core.includes(u))
        .sort()
      const src = readFileSync(sw, 'utf8').replace(/^self\.__NETA_BUILD__ = .*\n/, '')
      const version = createHash('sha256').update(JSON.stringify([core, rest]) + src).digest('hex').slice(0, 12)
      writeFileSync(sw, `self.__NETA_BUILD__ = ${JSON.stringify({ version, core, rest })};\n` + src)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineShell()],
  server: { proxy: { '/api': 'http://127.0.0.1:8788' } },
})
