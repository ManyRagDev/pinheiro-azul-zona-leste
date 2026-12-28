import { portal } from './paz-assets'
import { paginaDoPortal } from './rotas-portal'

const caminho = location.pathname.replace(/\/+$/, '') || '/'

async function usarPortal() {
  // A publicação da ficha controla os dados e os canais. O visual e os guias
  // estão disponíveis mesmo antes da primeira aplicação na Central.
  if (paginaDoPortal(caminho)) return true
  if (caminho !== '/contato' && caminho !== '/privacidade') return false
  try {
    const r = await fetch('/api/public', {
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(3500),
    })
    if (!r.ok) throw Error()
    const state = await r.json()
    if (
      state.operational !== true ||
      state.simulation !== false ||
      typeof state.institutionEnabled !== 'boolean'
    )
      throw Error()
    // Manter as páginas de atendimento e privacidade existentes até a troca.
    return state.institutionEnabled
  } catch {
    // Não redirecionar usuários para outro formulário em caso de indisponibilidade.
    return true
  }
}

async function iniciar() {
  if (!(await usarPortal())) {
    const fonte = document.createElement('link')
    fonte.rel = 'stylesheet'
    fonte.href =
      'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&display=swap'
    document.head.append(fonte)
    return import('./main.tsx')
  }
  document.body.style.margin = '0'
  const style = document.createElement('link')
  style.rel = 'stylesheet'
  style.href = portal.css
  document.head.append(style)
  await import(/* @vite-ignore */ portal.js)
}
void iniciar().catch(() => {
  const root = document.getElementById('root')
  if (!root || root.childElementCount) return
  const retry = document.createElement('button')
  retry.textContent = 'Não foi possível carregar. Tentar novamente'
  retry.onclick = () => location.reload()
  root.append(retry)
})
