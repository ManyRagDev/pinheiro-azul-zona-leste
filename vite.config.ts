import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { resolve } from 'node:path'

// Falhar antes de publicar se um módulo do aplicativo histórico voltar ao portal.
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'portal-m09',
      apply: 'build',
      generateBundle(_, bundle) {
        for (const item of Object.values(bundle)) {
          if (item.type !== 'chunk') continue
          for (const id of Object.keys(item.modules)) {
            if (id.startsWith(resolve('src') + '/') && !id.startsWith(resolve('src/m09') + '/'))
              this.error('Dependência fora da M09: ' + id)
          }
        }
        const home = bundle['index.html']
        if (home?.type === 'asset')
          this.emitFile({ type: 'asset', fileName: '404.html', source: home.source })
      },
      enforce: 'post',
    },
  ],
  css: { postcss: { plugins: [] } },
  server: { host: '127.0.0.1', port: 8080 },
  build: { assetsInlineLimit: 0 },
})
