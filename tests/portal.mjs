import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { publicAddress } from '../src/m09/routes.ts'

const address = (path) => publicAddress(new URL(path, 'https://portal.invalid'))

test('endereços salvos levam às páginas nativas', () => {
  for (const [from, to] of [
    ['/contact', '/contato'],
    ['/contato/', '/contato'],
    ['/about', '/#metodo'],
    ['/privacy', '/privacidade'],
    ['/legal', '/privacidade'],
    ['/termos', '/privacidade#uso'],
    ['/direitos-lgpd', '/privacidade#direitos'],
    ['/simulador', '/scanner'],
    ['/blog/', '/blog'],
  ]) {
    assert.equal(address(from), to)
    assert.equal(address(to), to)
  }
})

test('diagnósticos anteriores usam o Scanner M09 e preservam a intenção e a campanha', () => {
  for (const prefix of ['1', '2', '3'])
    assert.equal(address('/' + prefix + 'inteligencia'), '/scanner')
  for (const end of ['', '2', '3', '4', '5', '6'])
    assert.equal(address('/inteligencia' + end), '/scanner')
  assert.equal(
    address('/?diagnostico=1&perfil=primeiro_imovel&utm_source=guia'),
    '/scanner?utm_source=guia&jornada=primeiro-imovel',
  )
  assert.equal(address('/contact?utm_source=guia'), '/contato?utm_source=guia')
  assert.equal(address('/investimento?diagnostico=1&perfil=primeiro_imovel'), '/investimento')
})

test('o build só contém um aplicativo e as integrações da Central', () => {
  const files = readdirSync('dist', { recursive: true }).filter((x) => x.endsWith('.js'))
  assert.equal(files.length, 1)
  const script = readFileSync('dist/' + files[0], 'utf8')
  assert.doesNotMatch(
    script,
    /supabase\.co|leads_contato|mini-relatorio|Receber Diagnóstico|\/src\/assets\//i,
  )
  for (const entry of [
    '/api/public',
    '/api/capture',
    '/api/brand/',
    'pz-contact',
    'pz-policy',
    'pz-journey',
  ])
    assert.ok(script.replaceAll('\\/', '/').includes(entry), entry)
  assert.deepEqual(readdirSync('api').sort(), ['brand', 'capture.js', 'public.js'])
  for (const file of ['index.html', '404.html'])
    assert.ok(readFileSync('dist/' + file, 'utf8').includes('/' + files[0]))
})

import { articles } from '../src/m09/portal/articles.ts'
import { portalConfig } from '../paz/ponte.js'

test('educativo só após resposta operacional válida e sem divulgar rascunho, contatos ou captação', () => {
  const draft = {
    operational: true,
    simulation: false,
    institutionEnabled: false,
    catalogEnabled: true,
    captureEnabled: true,
    offers: [{ id: 'teste' }],
    institution: { name: 'rascunho' },
    parameters: { annualRatePercent: 0 },
  }
  assert.deepEqual(portalConfig(draft), {
    operational: true,
    simulation: false,
    institutionEnabled: false,
    scannerMode: 'educational',
    scannerEnabled: true,
    captureEnabled: false,
    catalogEnabled: false,
    offers: [],
  })
  for (const patch of [
    { operational: false },
    { simulation: true },
    { institutionEnabled: undefined },
    { institutionEnabled: 0 },
    { offers: null },
  ])
    assert.throws(() => portalConfig({ ...draft, ...patch }))
  const active = { ...draft, institutionEnabled: true, scannerEnabled: false }
  assert.deepEqual(portalConfig(active), active)
})

test('simulador e artigos têm URLs próprias, prévias estáticas e capas JPEG no build', () => {
  const slugs = [
    'guia-completo-comprar-imovel-zona-leste',
    'melhores-bairros-zona-leste-familias',
    'valorizar-imovel-antes-venda-zona-leste',
  ]
  assert.deepEqual(
    articles.map((a) => a.slug),
    slugs,
  )
  const sitemap = readFileSync('public/sitemap.xml', 'utf8')
  for (const path of ['/blog', '/scanner', ...slugs.map((slug) => '/blog/' + slug)]) {
    assert.equal(address(path), path)
    const page = readFileSync('dist/paginas' + path + '.html', 'utf8')
    const url = 'https://www.pinheiroazul.com.br' + path
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'))
    assert.ok(page.includes('rel="canonical" href="' + url + '"'))
    assert.ok(page.includes('property="og:url" content="' + url + '"'))
    for (const attr of [
      'property="og:title"',
      'property="og:description"',
      'property="og:image"',
      'name="description"',
    ])
      assert.equal(page.split(attr).length, 2)
    const file = new URL(page.match(/property="og:image" content="([^"]+)"/)[1])
    assert.equal(file.origin, 'https://www.pinheiroazul.com.br')
    assert.equal(
      readFileSync('dist' + file.pathname)
        .subarray(0, 3)
        .toString('hex'),
      'ffd8ff',
    )
    assert.ok(page.includes('type="module"'))
    if (path.startsWith('/blog/')) assert.ok(page.includes('<article>'))
  }
})
