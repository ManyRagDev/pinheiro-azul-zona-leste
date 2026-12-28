// Endereços já compartilhados continuam dentro da única interface pública.
const aliases = new Map([
  ['/index4', '/'],
  ['/index.html', '/'],
  ['/contact', '/contato'],
  ['/about', '/#metodo'],
  ['/sobre', '/#metodo'],
  ['/legal', '/privacidade'],
  ['/privacy', '/privacidade'],
  ['/tratamento-de-dados', '/privacidade#dados'],
  ['/direitos-lgpd', '/privacidade#direitos'],
  ['/cookies', '/privacidade#navegacao'],
  ['/termos', '/privacidade#uso'],
  ['/blog', '/#jornadas'],
  ['/blog/guia-completo-comprar-imovel-zona-leste', '/primeiro-imovel'],
  ['/blog/melhores-bairros-zona-leste-familias', '/upgrade-moradia'],
  ['/blog/valorizar-imovel-antes-venda-zona-leste', '/anuncie-seu-imovel'],
])
const profiles = new Map([
  ['primeiro_imovel', 'primeiro-imovel'],
  ['upgrade_moradia', 'upgrade-moradia'],
  ['venda_imovel', 'anuncie-seu-imovel'],
  ['investimento', 'investimento'],
])
export function publicAddress(current: URL) {
  const path = current.pathname.replace(/\/+$/, '').toLowerCase() || '/'
  const legacyScanner = /^\/(?:[123]inteligencia|inteligencia[2-6]?)$/.test(path)
  const target = new URL(legacyScanner ? '/scanner' : aliases.get(path) || path, current.origin)
  target.search = current.search
  if (!target.hash) target.hash = current.hash
  if (target.searchParams.get('diagnostico') === '1') {
    if (target.pathname === '/') {
      target.pathname = '/scanner'
      const journey = profiles.get(target.searchParams.get('perfil') || '')
      if (journey) target.searchParams.set('jornada', journey)
      target.hash = ''
    }
    target.searchParams.delete('diagnostico')
    target.searchParams.delete('perfil')
  }
  return target.pathname + target.search + target.hash
}

// Preservar a atribuição sem copiar parâmetros financeiros ou dados de contato.
export function contextLink(path: string, journey?: string) {
  const source = new URLSearchParams(location.search)
  const query = new URLSearchParams()
  for (const key of ['utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term']) {
    const value = source.get(key)
    if (value) query.set(key, value.slice(0, 100))
  }
  if (journey) query.set('jornada', journey)
  return path + (query.size ? '?' + query : '')
}
