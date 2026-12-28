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
    ['/blog', '/#jornadas'],
    ['/blog/guia-completo-comprar-imovel-zona-leste', '/primeiro-imovel'],
    ['/blog/melhores-bairros-zona-leste-familias', '/upgrade-moradia'],
    ['/blog/valorizar-imovel-antes-venda-zona-leste', '/anuncie-seu-imovel'],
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
