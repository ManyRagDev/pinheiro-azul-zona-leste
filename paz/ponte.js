// Apenas a função server-side usa a identidade OIDC de produção. A origem recebe um token de curta duração.
// Nenhum cookie, Authorization, parâmetro de destino ou cabeçalho da Central é repassado.
import { request } from 'node:https'
import { isIPv4 } from 'node:net'
const site = 'www.pinheiroazul.com.br'
const origin = 'https://' + site
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
}
const reject = (status) =>
  Response.json(
    {
      error:
        status === 503
          ? 'Não foi possível confirmar agora. Tente novamente com os mesmos dados.'
          : 'Requisição indisponível.',
    },
    { status, headers },
  )
function upstream(config, path, body, identity) {
  const { ip, certificate } = config
  const ca = Buffer.from(certificate, 'base64')
  const pem =
    '-----BEGIN CERTIFICATE-----\n' + ca.toString('base64') + '\n-----END CERTIFICATE-----\n'
  if (!isIPv4(ip) || !ca.length || !identity) throw Error('Configuração incompleta')
  return new Promise((resolve, reject) => {
    const h = { host: site, authorization: 'Bearer ' + identity, accept: 'application/json' }
    if (body)
      Object.assign(h, {
        origin,
        'content-length': String(body.length),
        'content-type': 'application/json',
      })
    const req = request(
      {
        hostname: ip,
        port: 4549,
        servername: 'paz-api.internal',
        path,
        method: body ? 'POST' : 'GET',
        headers: h,
        ca: pem,
        rejectUnauthorized: true,
        minVersion: 'TLSv1.2',
        agent: false,
        signal: AbortSignal.timeout(body ? 9000 : 4500),
      },
      (res) => {
        const parts = []
        let size = 0
        res.on('data', (chunk) => {
          size += chunk.length
          if (size > 4200000) res.destroy(Error('Limite de resposta'))
          else parts.push(chunk)
        })
        res.on('error', reject)
        res.on('end', () =>
          resolve({
            status: res.statusCode,
            data: Buffer.concat(parts),
            type: (res.headers['content-type'] || '').split(';')[0],
          }),
        )
      },
    )
    req.on('error', reject)
    req.end(body)
  })
}
// Antes da publicação da ficha só há conteúdo editorial e cálculo local.
// Uma ficha publicada passa a controlar o Scanner, inclusive seu desligamento.
export function portalConfig(data) {
  if (
    data.operational !== true ||
    data.simulation !== false ||
    typeof data.institutionEnabled !== 'boolean' ||
    !Array.isArray(data.offers)
  )
    throw Error('Configuração indisponível')
  if (data.institutionEnabled) return data
  return {
    operational: true,
    simulation: false,
    institutionEnabled: false,
    captureEnabled: false,
    catalogEnabled: false,
    scannerEnabled: true,
    scannerMode: 'educational',
    offers: [],
  }
}

export async function bridge(req, route) {
  try {
    const u = new URL(req.url)
    if (u.origin !== origin || u.search || process.env.VERCEL_ENV !== 'production')
      return reject(404)
    const path = u.pathname
    const capture = route === 'capture'
    const brand = route === 'brand'
    if (brand ? !/^\/api\/brand\/[0-9a-f-]{36}$/.test(path) : path !== '/api/' + route)
      return reject(404)
    if (!['capture', 'public', 'brand'].includes(route)) return reject(404)
    if (req.method !== (capture ? 'POST' : 'GET')) return reject(405)
    let body
    if (capture) {
      if (
        req.headers.get('origin') !== origin ||
        req.headers.get('sec-fetch-site') === 'cross-site'
      )
        return reject(403)
      if (!/^application\/json(?:;|$)/i.test(req.headers.get('content-type') || ''))
        return reject(415)
      if (Number(req.headers.get('content-length')) > 131072) return reject(413)
      body = Buffer.from(await req.arrayBuffer())
      if (!body.length || body.length > 131072) return reject(413)
      try {
        JSON.parse(body.toString('utf8'))
      } catch {
        return reject(400)
      }
    }
    const identity = req.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN
    if (!process.env.PAZ_ORIGEM_PUBLICA || !identity) return reject(503)
    const payload = await upstream(JSON.parse(process.env.PAZ_ORIGEM_PUBLICA), path, body, identity)
    if (payload.status >= 500) return reject(503)
    if (brand && !['image/jpeg', 'image/png', 'image/webp'].includes(payload.type))
      return reject(404)
    if (!brand && payload.type !== 'application/json') return reject(503)
    if (route === 'public') {
      if (payload.status !== 200) return reject(503)
      return Response.json(portalConfig(JSON.parse(payload.data.toString('utf8'))), { headers })
    }
    return new Response(payload.data, {
      status: payload.status,
      headers: { ...headers, 'Content-Type': payload.type },
    })
  } catch {
    return reject(503)
  }
}
