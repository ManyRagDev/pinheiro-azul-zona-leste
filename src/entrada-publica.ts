import { portal } from './paz-assets'

// Aplicar a revisão institucional na Central é o ato que ativa a nova vitrine.
// O catálogo Business, o blog, os termos e os caminhos históricos permanecem disponíveis.
const caminhos = new Set([
  '/',
  '/primeiro-imovel',
  '/upgrade-moradia',
  '/investimento',
  '/anuncie-seu-imovel',
  '/preparar-compra',
  '/privacidade',
  '/contato',
  '/scanner',
])
const destino = location.pathname.replace(/\/$/, '') || '/'
const principal = location.hostname === 'www.pinheiroazul.com.br'
const memoria = 'paz.portal.ativo'
const anterior = () => import('./main.tsx')

async function iniciar() {
  if (!principal || !caminhos.has(destino)) return anterior()
  try {
    const resp = await fetch('/api/public', {
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(2800),
    })
    if (!resp.ok) throw Error()
    const v = await resp.json()
    if (
      v.operational !== true ||
      v.simulation !== false ||
      typeof v.institutionEnabled !== 'boolean'
    )
      throw Error()
    if (!v.institutionEnabled) {
      try {
        localStorage.removeItem(memoria)
      } catch {}
      return anterior()
    }
    try {
      localStorage.setItem(memoria, '1')
    } catch {}
  } catch {
    // Uma indisponibilidade nunca deve trocar de formulário durante um atendimento em andamento.
    try {
      if (localStorage.getItem(memoria) !== '1') return anterior()
    } catch {
      return anterior()
    }
  }
  document.documentElement.lang = 'pt-BR'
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
