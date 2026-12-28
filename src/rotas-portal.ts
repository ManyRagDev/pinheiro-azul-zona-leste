const caminhos = new Set([
  '/',
  '/primeiro-imovel',
  '/upgrade-moradia',
  '/investimento',
  '/anuncie-seu-imovel',
  '/preparar-compra',
  '/scanner',
])

export function paginaDoPortal(caminho: string) {
  return caminhos.has(caminho.replace(/\/+$/, '') || '/')
}
