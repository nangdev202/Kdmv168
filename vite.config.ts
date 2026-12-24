import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Writes sw.js with the list of built files, so the app opens without a connection. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const publicFiles = readdirSync('public')
      const files = ['/index.html', ...Object.keys(bundle).filter((f) => f !== 'index.html').map((f) => `/${f}`), ...publicFiles.map((f) => `/${f}`)]
      // Built file names carry their own hash; index.html and public files need theirs added.
      const hash = createHash('sha256').update(files.join()).update(readFileSync('index.html'))
      publicFiles.forEach((f) => hash.update(readFileSync(`public/${f}`)))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: worker(`kdmv-${hash.digest('hex').slice(0, 10)}`, files) })
    },
  }
}

// Pages come from the network when possible so updates show up; files come from the cache.
// A new version takes over once every tab of the old one is closed.
const worker = (cache: string, files: string[]) => `const CACHE = '${cache}'
const FILES = ${JSON.stringify(files)}
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kdmv-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const cached = (key) => caches.match(key, { cacheName: CACHE, ignoreVary: true })
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => cached('/index.html')))
  else e.respondWith(cached(url.pathname).then((hit) => hit || fetch(e.request)))
})
`

export default defineConfig({ plugins: [react(), tailwindcss(), offline()] })
