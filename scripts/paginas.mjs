import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { articles, pageInfo } from '../src/m09/portal/articles.ts'

const origin = 'https://www.pinheiroazul.com.br'
const html = readFileSync('dist/index.html', 'utf8').replace(
  /\s*<meta (?:property="og:|name="(?:description|twitter:))[^>]*>/g,
  '',
)
const assets = readdirSync('dist/assets')
const escape = (v) =>
  v
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

// Entregar metadados sem executar JS e uma leitura básica para navegadores sem scripts.
function reading(item) {
  const content = item
    ? '<article><h1>' +
      escape(item.title) +
      '</h1><p>' +
      escape(item.opening) +
      '</p>' +
      item.sections
        .map(([name, p]) => '<h2>' + escape(name) + '</h2><p>' + escape(p) + '</p>')
        .join('') +
      '</article><a href="/blog">Voltar ao blog</a>'
    : '<h1>Blog Pinheiro Azul</h1>' +
      articles
        .map(
          (a) =>
            '<h2><a href="/blog/' +
            a.slug +
            '">' +
            escape(a.title) +
            '</a></h2><p>' +
            escape(a.description) +
            '</p>',
        )
        .join('')
  return '<noscript><main class="pz-wrap">' + content + '</main></noscript>'
}

mkdirSync('dist/paginas/blog', { recursive: true })
for (const path of ['/scanner', '/blog', ...articles.map((a) => '/blog/' + a.slug)]) {
  const meta = pageInfo(path)
  const file = assets.find((f) => f.startsWith(meta.image + '-') && f.endsWith('.jpg'))
  if (!file) throw Error('Capa ausente para ' + path)
  const title = escape(meta.title + ' | Pinheiro Azul')
  const desc = escape(meta.description)
  const image = origin + '/assets/' + file
  const url = origin + path
  const isArticle = 'slug' in meta
  const tags = [
    '<title>' + title + '</title>',
    '<link rel="canonical" href="' + url + '">',
    '<meta name="description" content="' + desc + '">',
    '<meta property="og:type" content="' + (isArticle ? 'article' : 'website') + '">',
    '<meta property="og:site_name" content="Pinheiro Azul">',
    '<meta property="og:locale" content="pt_BR">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + desc + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1024">',
    '<meta property="og:image:height" content="576">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="' + image + '">',
  ]
  const fallback =
    path === '/scanner'
      ? '<noscript>Ative o JavaScript para simular sua compra.</noscript>'
      : reading(isArticle ? meta : null)
  const page = html
    .replace(/<title>.*?<\/title>/, tags.join('\n    '))
    .replace('<body>', '<body>' + fallback)
  writeFileSync('dist/paginas' + path + '.html', page)
}
