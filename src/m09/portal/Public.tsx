import { contextLink } from '../routes'
import { REFERENCE_CONTEXT, validateParameters, type Parameters } from './parameters'
import { Blog } from './Blog'
import { articles, pageInfo } from './articles'
import Catalog from './Catalog'
import { Territory } from './Territory'
import { Cover, Journey, Method } from './Edition'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Menu,
  X,
  KeyRound,
  CalendarDays,
  HousePlus,
  ChartNoAxesCombined,
  Signpost,
} from 'lucide-react'
import { ScannerForm } from './ScannerForm'
import { basePlan, formatCurrency as brl, type Plan } from './engine'
import { type Row } from '../shared'
import logo from './simbolo.webp'
import hero from './blog-bairros-familias.jpg'
import couple from './hero-couple.jpg'
import house from './blog-valorizar-imovel.jpg'
import meeting from './blog-compra-imovel.jpg'
import './public.css'
import { privacyTitle, privacySections, privacyVersion } from './privacy'

const paths = [
  [
    'primeiro-imovel',
    'Primeiro imóvel',
    'Seu primeiro endereço.',
    'Organize entrada, despesas e deslocamento. Conte com a gente para conferir os detalhes da sua primeira compra.',
    couple,
  ],
  [
    'upgrade-moradia',
    'Trocar de imóvel',
    'Espaço para uma nova fase.',
    'Compare o que ganha em espaço e tempo de trajeto. Planeje a venda do imóvel atual junto com a compra.',
    hero,
  ],
  [
    'investimento',
    'Investir',
    'Compare antes de investir.',
    'Entenda o custo total de aquisição, os prazos de entrega e o potencial de uso de cada opção.',
    meeting,
  ],
  [
    'anuncie-seu-imovel',
    'Vender',
    'Sua casa, uma nova história.',
    'Converse sobre a localização, o estado de conservação e o prazo desejado para planejar a venda.',
    house,
  ],
  [
    'preparar-compra',
    'Preparar a compra',
    'No seu tempo.',
    'A compra ainda não cabe no orçamento? Organize prioridades e escolha um passo possível. Podemos conversar sem compromisso e sem promessa de crédito.',
    meeting,
  ],
]
function attribution() {
  const p = new URLSearchParams(location.search)
  const clean = (key: string) =>
    p
      .get(key)
      ?.replace(/[^\p{L}\d _.-]/gu, '')
      .slice(0, 60)
  return { origin: clean('utm_source') || 'Portal', campaign: clean('utm_campaign') || '' }
}
function Request({
  message,
  pageName,
  defaultRegion,
  defaultRooms,
  version,
  parameterVersion,
  brand,
  intent,
  operational = false,
  offer,
  plan,
  back,
  done,
}: {
  pageName: string
  defaultRegion?: string
  defaultRooms?: string
  version?: string
  parameterVersion?: string
  brand: string
  message?: string
  operational?: boolean
  intent: string
  offer?: Row
  plan?: Plan
  back: () => void
  done: () => void
}) {
  const [key, setKey] = useState(() => {
    try {
      return sessionStorage.getItem('paz.pending') || crypto.randomUUID()
    } catch {
      return crypto.randomUUID()
    }
  })
  const [protocol, setProtocol] = useState('')
  const [error, setError] = useState('')
  const [uncertain, setUncertain] = useState(() => {
    try {
      return !!sessionStorage.getItem('paz.pending')
    } catch {
      return false
    }
  })
  function clearAttempt() {
    try {
      sessionStorage.removeItem('paz.pending')
    } catch {
      // O navegador pode bloquear o armazenamento. A chave em memória ainda será renovada.
    }
    setUncertain(false)
    setError('')
    setKey(crypto.randomUUID())
  }
  const [busy, setBusy] = useState(false)
  const [share, setShare] = useState(false)
  const [limits, setLimits] = useState(false)
  const [source] = useState(attribution)
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const read = (key: string) => String(form.get(key) || '').trim()
    const email = read('email')
    const phone = read('phone')
    const preferredChannel = read('preferredChannel') || (email ? 'E-mail' : 'Telefone')
    if (!phone && !email) {
      setError('Informe um e-mail ou um telefone com DDD para receber o retorno.')
      return
    }
    if (preferredChannel === 'E-mail' ? !email : !phone) {
      setError('Preencha o contato correspondente ao canal escolhido.')
      return
    }
    if (phone && (!/^[+()0-9 -]+$/.test(phone) || !/^\d{10,13}$/.test(phone.replace(/\D/g, '')))) {
      setError('Confira o telefone e inclua o DDD.')
      return
    }
    const details: Record<string, string | number> = {}
    for (const key of ['region', 'purpose', 'currentProperty'])
      if (read(key)) details[key] = read(key)
    for (const key of ['rooms', 'days', ...(limits ? ['budget', 'entry'] : [])])
      if (read(key)) details[key] = Number(read(key))
    const required = form
      .getAll('required')
      .map(String)
      .filter((k) => Object.hasOwn(details, k))
    const values = {
      name: read('name'),
      email,
      phone,
      preferredChannel,
      message: read('message'),
      ...details,
      required,
      page: pageName,
      context: plan
        ? 'Diagnóstico'
        : offer
          ? 'Ficha do imóvel'
          : defaultRegion
            ? 'Busca personalizada'
            : 'Atendimento',
      privacyVersion: version || privacyVersion,
    }

    if (
      /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b(?:cpf|senha|cvv|cartão)\s*[:=-]?\s*\d/i.test(
        [values.message, values.name, details.region].join(' '),
      )
    ) {
      setError('Remova os dados de documento, senha ou cartão antes de enviar.')
      return
    }
    setBusy(true)
    setError('')
    try {
      try {
        sessionStorage.setItem('paz.pending', key)
      } catch {
        // Sem armazenamento, o reenvio com a mesma chave funciona enquanto o formulário está aberto.
      }
      const response = await fetch('/api/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          ...source,
          key,
          intent,
          consent: read('consent') === 'on',
          offerId: offer?.id,
          displayedPrice: offer?.price,
          displayedVersion: offer?.versionId,
          parameterVersion: share && plan ? parameterVersion : undefined,
          share: share && !!plan,
          plan: share ? plan : undefined,
        }),
        signal: AbortSignal.timeout(12000),
      })
      const receipt = await response.json()
      if (!response.ok) {
        if (!uncertain && response.status < 500) clearAttempt()
        else setUncertain(true)
        setError(receipt.error || 'Confira os dados e tente de novo.')
        return
      }
      clearAttempt()
      setProtocol(receipt.protocol)
    } catch {
      setUncertain(true)
      setError(
        'Sem confirmação. Repita aqui, com os mesmos dados, para recuperar o protocolo sem duplicar o pedido.',
      )
    } finally {
      setBusy(false)
    }
  }
  if (protocol)
    return (
      <section className="pz-form" role="status">
        <CheckCircle2 size={36} />
        <h2>Solicitação recebida</h2>
        <p>
          Protocolo <b>{protocol}</b>
        </p>
        <p>
          Guarde o protocolo para retomar a conversa. O pedido entrou na fila de atendimento. Esta
          confirmação não indica entrega de material.{' '}
          {operational
            ? 'O retorno será tratado pela equipe.'
            : 'Neste ambiente, nenhum e-mail será enviado.'}
        </p>
        <button className="primary" onClick={done}>
          Concluir
        </button>
      </section>
    )
  return (
    <form
      className="pz-form"
      onSubmit={send}
      onInput={() => {
        if (error && !uncertain) setError('')
      }}
    >
      <button type="button" disabled={busy} className="pz-back" onClick={back}>
        <ArrowLeft size={17} />
        Voltar
      </button>
      <h2>Solicitar atendimento</h2>
      <p>
        {intent} {offer && ' · ' + offer.title + ' · ' + brl(offer.price)}
      </p>
      {!operational && <small>Ambiente local de demonstração. Use apenas dados fictícios.</small>}
      <fieldset disabled={busy}>
        <label>
          Nome
          <input required minLength={2} maxLength={100} name="name" autoComplete="off" />
        </label>
        <div className="pz-pair">
          <label>
            E-mail
            <input type="email" name="email" maxLength={200} autoComplete="off" />
          </label>
          <label>
            Telefone ou WhatsApp
            <input
              type="tel"
              name="phone"
              maxLength={24}
              placeholder="Com DDD"
              autoComplete="off"
            />
          </label>
        </div>
        <small>Informe pelo menos um contato.</small>
        <div>
          <label htmlFor="return-channel">Como prefere receber a resposta?</label>
          <select id="return-channel" name="preferredChannel" defaultValue="">
            <option value="">Pelo contato informado</option>
            <option>WhatsApp</option>
            <option>Telefone</option>
            <option>E-mail</option>
          </select>
        </div>
        <label>
          O que gostaria de saber?
          <textarea
            defaultValue={message}
            aria-describedby="pz-minimize"
            name="message"
            maxLength={1200}
            rows={3}
          />
        </label>
        <small id="pz-minimize">Não informe CPF, senha ou dados bancários.</small>
        <details className="pz-optional" open={!!defaultRegion || !!defaultRooms}>
          <summary>Detalhes do meu plano · opcional</summary>
          <p>Marque o que for indispensável. Os demais critérios ajudam a orientar a conversa.</p>
          <div className="pz-pair">
            <div>
              <label>
                Região ou bairro
                <input name="region" defaultValue={defaultRegion} maxLength={120} />
              </label>
              <label className="pz-check">
                <input type="checkbox" name="required" value="region" />
                Região indispensável
              </label>
            </div>
            <div>
              <label>
                Dormitórios (mínimo)
                <input type="number" min="0" max="50" name="rooms" defaultValue={defaultRooms} />
              </label>
              <label className="pz-check">
                <input type="checkbox" name="required" value="rooms" />
                Mínimo indispensável
              </label>
            </div>
            <div>
              <label>
                Prazo em dias
                <input type="number" min="0" max="36500" name="days" />
              </label>
              <label className="pz-check">
                <input type="checkbox" name="required" value="days" />
                Prazo indispensável
              </label>
            </div>
            <label>
              Finalidade
              <select name="purpose">
                <option value="">Ainda estou avaliando</option>
                <option>Moradia</option>
                <option>Aluguel</option>
                <option>Revenda</option>
                <option>Venda</option>
                <option>Uso futuro</option>
              </select>
            </label>
          </div>
          <label>
            Imóvel atual
            <select name="currentProperty">
              <option value="">Prefiro conversar depois</option>
              <option>Moro de aluguel</option>
              <option>Preciso vender para comprar</option>
              <option>Tenho imóvel próprio</option>
              <option>Outro</option>
            </select>
          </label>
          <label className="pz-check">
            <input type="checkbox" checked={limits} onChange={(e) => setLimits(e.target.checked)} />
            Informar à equipe meu orçamento e minha entrada
          </label>
          {limits && (
            <div className="pz-pair">
              <div>
                <label>
                  Orçamento máximo (R$)
                  <input type="number" name="budget" min="1" max="1000000000" step=".01" />
                </label>
                <label className="pz-check">
                  <input type="checkbox" name="required" value="budget" />
                  Limite indispensável
                </label>
              </div>
              <label>
                Entrada disponível (R$)
                <input type="number" min="0" max="1000000000" name="entry" step=".01" />
              </label>
            </div>
          )}
        </details>
        {plan && (
          <label className="pz-check">
            <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
            Compartilhar com a equipe meu diagnóstico, incluindo renda, valores e respostas.
          </label>
        )}
        <label className="pz-check">
          <input type="checkbox" name="consent" required />
          Autorizo a empresa {brand} a registrar esta solicitação e meus dados para atendimento.
        </label>
        <a className="pz-notice" href="/privacidade" target="_blank" rel="noopener">
          Privacidade e atendimento (nova aba) <ArrowUpRight size={16} />
        </a>
        {error && <p role="alert">{error}</p>}
        {uncertain && (
          <details>
            <summary>Pedido ainda sem confirmação</summary>
            <p>
              Repita os mesmos dados para conferir. Começar outro pedido pode gerar dois
              atendimentos.
            </p>
            <button type="button" onClick={clearAttempt}>
              Iniciar outra solicitação
            </button>
          </details>
        )}
        <button className="primary">
          {busy ? 'Registrando…' : 'Enviar solicitação'}
          <ArrowRight size={17} />
        </button>
      </fieldset>
    </form>
  )
}

function OfferContext({ offer }: { offer: Row }) {
  return (
    <div className="sc-link">
      <strong>{offer.title}</strong> · {offer.region} · {brl(offer.price)}
      <p>
        {offer.plan === 'a_vista'
          ? 'Tabela à vista. O financiamento abaixo é apenas uma hipótese de estudo.'
          : 'Apenas o preço veio da oferta. Confira a entrada, os reforços e o plano com a equipe.'}
      </p>
    </div>
  )
}
type PublicData = {
  simulation?: boolean
  offers: Row[]
  operational: boolean
  scannerEnabled: boolean
  institutionEnabled: boolean
  captureEnabled: boolean
  catalogEnabled: boolean
  parameters?: Parameters
  institution?: Record<string, string>
  privacyVersion?: string
}
function brand(data: PublicData) {
  return data.institution?.tradeName || 'Pinheiro Azul'
}
const formatCreci = (s: string) => (/^CRECI/i.test(s) ? s : 'CRECI ' + s)
function Institution({ data }: { data: PublicData }) {
  const i = data?.institution
  return (
    <footer className="pz-wrap pz-footer">
      <div>
        <strong>{i?.legalName || brand(data)}</strong>
        {(i?.creci || i?.city) && (
          <p>{[i.city, i.creci && formatCreci(i.creci)].filter(Boolean).join(' · ')}</p>
        )}
        {i?.registration && <p>CNPJ · {i.registration}</p>}
        {i?.address && <p>{i.address}</p>}
        {i?.region && <p>Região de atendimento · {i.region}</p>}
        {i?.hours && <p>Horários · {i.hours}</p>}
        {i?.channel && <p>Canal preferencial · {i.channel}</p>}
        {i?.responsibleName && (
          <p>
            Responsável técnico · {i.responsibleName}
            {i.responsibleCreci && ' · ' + formatCreci(i.responsibleCreci)}
          </p>
        )}
        {(i?.contactEmail || i?.contactPhone) && (
          <p>{[i.contactEmail, i.contactPhone].filter(Boolean).join(' · ')}</p>
        )}
      </div>
      <a
        href={contextLink('/contato', paths.find((p) => p[0] === location.pathname.slice(1))?.[0])}
      >
        Contato
      </a>
      {data.scannerEnabled && location.pathname !== '/scanner' && (
        <a href={contextLink('/scanner')}>Simulador</a>
      )}
      <a href={contextLink('/blog')}>Blog</a>
      <a href="/privacidade">Privacidade</a>
    </footer>
  )
}
function FullScanner({ data, journey }: { data: PublicData; journey?: string[] }) {
  const list = data.offers
  const status = list.length ? '' : 'Os valores iniciais são exemplos. Ajuste-os à sua realidade.'
  const operational = data.operational
  const [choice, pick] = useState('')
  const [offer, setOffer] = useState<Row>()
  const [plan, setPlan] = useState<Plan>()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (plan) dialog.current?.showModal()
    else dialog.current?.close()
  }, [plan])
  return (
    <div className="pz-public">
      <header className="pz-head">
        <div className="pz-wrap">
          <a href={'/' + location.search} className="pz-logo">
            <img src={logo} alt="" />
            <span title={brand(data)}>{brand(data)}</span>
          </a>
          <a
            href={
              '/' +
              (journey?.[0] || '') +
              location.search +
              (list.length ? '#imoveis' : data.captureEnabled ? '#busca' : '#bairros')
            }
            className="pz-call"
          >
            {list.length
              ? 'Ver imóveis'
              : data.captureEnabled
                ? 'Pedir uma busca'
                : 'Guia de bairros'}{' '}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </header>
      <main className="pz-wrap sc-full">
        <span className="pz-tag">
          Simulador imobiliário / {journey?.[1] || data.institution?.region || 'Zona Leste'}
        </span>
        <h1>Quanto cabe no seu plano?</h1>
        <p>
          Veja a entrada, os custos e o impacto das parcelas na sua renda. Simule sem cadastro.{' '}
          {data.captureEnabled
            ? 'Você escolhe se quer compartilhar.'
            : 'Os valores ficam só nesta página e não são enviados à equipe.'}
        </p>
        <div className="sc-source">
          {status ? (
            <span role="status">{status}</span>
          ) : (
            <>
              <label>
                Partir de uma oferta
                <select value={choice} onChange={(e) => pick(e.target.value)}>
                  <option value="">Valores de exemplo</option>
                  {list.map((o) => (
                    <option value={o.id} key={o.id}>
                      {o.title} · {brl(o.price)}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="pz-sun"
                disabled={choice === (offer?.id || '')}
                onClick={() => setOffer(list.find((o) => o.id === choice))}
              >
                Substituir cenário
              </button>
            </>
          )}
          <small>
            Iniciar outro cenário limpa os valores e a comparação atual. Os dados são descartados ao
            sair da página.
          </small>
        </div>
        {offer && <OfferContext offer={offer} />}
        <ScannerForm
          readOnly={!data.captureEnabled}
          parameters={data.parameters}
          key={offer?.id || 'free'}
          listedPrice={offer?.price}
          initial={
            offer
              ? {
                  ...basePlan,
                  propertyValue: offer.price,
                  downPayment: Math.min(basePlan.downPayment, offer.price),
                }
              : basePlan
          }
          label="Solicitar atendimento"
          onSave={setPlan}
        />
        <section className="sc-next">
          <h2>Antes de tomar uma decisão</h2>
          <ol>
            <li>
              <strong>Preserve uma reserva.</strong> Separe os custos de compra e o que precisa
              continuar disponível para emergências.
            </li>
            <li>
              <strong>Teste outra hipótese.</strong> Fixe o cenário e mude uma variável por vez para
              entender o efeito na primeira parcela.
            </li>
            <li>
              <strong>Confira as condições.</strong> Peça uma proposta com taxas e custo efetivo
              total. A simulação não garante crédito.
            </li>
          </ol>
        </section>
      </main>
      <Institution data={data} />
      <dialog
        ref={dialog}
        className="pz-modal"
        aria-label="Atendimento"
        onCancel={() => setPlan(undefined)}
      >
        {plan && (
          <Request
            intent={journey?.[1] || 'Diagnóstico de compra'}
            pageName={journey?.[0] || 'scanner'}
            version={data.privacyVersion}
            parameterVersion={data.parameters?.version}
            brand={brand(data)}
            operational={operational}
            offer={offer}
            plan={plan}
            back={() => setPlan(undefined)}
            done={() => setPlan(undefined)}
          />
        )}
      </dialog>
    </div>
  )
}
// O guia contém só conteúdo editorial. Nunca compor este objeto com campos
// do rascunho ou com uma resposta parcial da API.
const guide: PublicData = {
  operational: true,
  simulation: false,
  offers: [],
  institutionEnabled: false,
  scannerEnabled: false,
  captureEnabled: false,
  catalogEnabled: false,
}
export default function Public() {
  const [data, update] = useState<PublicData>()
  const [load, setLoad] = useState('Carregando opções…')
  const route = location.pathname.slice(1)
  async function reload() {
    setLoad('Carregando opções…')
    try {
      const res = await fetch('/api/public', {
        signal: AbortSignal.timeout(10000),
        cache: 'no-store',
      })
      if (!res.ok) throw Error()
      const payload = await res.json()
      if (
        payload.operational !== true ||
        payload.simulation !== false ||
        typeof payload.institutionEnabled !== 'boolean' ||
        !Array.isArray(payload.offers)
      )
        throw Error()
      if (!payload.institutionEnabled) {
        update(
          payload.scannerMode === 'educational' && payload.scannerEnabled === true
            ? { ...guide, scannerEnabled: true, parameters: REFERENCE_CONTEXT }
            : guide,
        )
        setLoad('')
        return
      }
      const operational = payload.operational === true
      const allowed = (value: unknown) => value === true
      const catalogEnabled = allowed(payload.catalogEnabled)
      const scannerEnabled = allowed(payload.scannerEnabled)
      update({
        ...payload,
        operational,
        offers: catalogEnabled ? payload.offers : [],
        catalogEnabled,
        scannerEnabled: scannerEnabled && (!operational || !!payload.parameters),
        captureEnabled: allowed(payload.captureEnabled),
        institutionEnabled: allowed(payload.institutionEnabled),
        parameters:
          scannerEnabled && payload.parameters ? validateParameters(payload.parameters) : undefined,
      })
      setLoad('')
    } catch {
      update(undefined)
      setLoad('Não foi possível carregar o portal.')
    }
  }
  useEffect(() => {
    void reload()
    const resumed = (e: PageTransitionEvent) => {
      if (e.persisted) void reload()
    }
    window.addEventListener('pageshow', resumed)
    return () => window.removeEventListener('pageshow', resumed)
  }, [])
  useEffect(() => {
    const meta = pageInfo(location.pathname)
    if (meta) {
      document.title = meta.title + ' | Pinheiro Azul'
      document.querySelector('meta[name=description]')?.setAttribute('content', meta.description)
      return
    }
    document.title =
      (route === 'contato' ? 'Contato | ' : route === 'privacidade' ? 'Privacidade | ' : '') +
      (data?.institutionEnabled
        ? brand(data)
        : 'Pinheiro Azul | Guia de imóveis na Zona Leste de São Paulo')
    document
      .querySelector('meta[name=description]')
      ?.setAttribute(
        'content',
        data?.institutionEnabled
          ? data.institution?.description || brand(data)
          : 'Conheça os bairros da Zona Leste de São Paulo e planeje a compra, a troca ou a venda do seu imóvel com a Pinheiro Azul.',
      )
  }, [data, route])
  const view = data ?? guide
  const journey = paths.find((x) => x[0] === new URLSearchParams(location.search).get('jornada'))
  const article = articles.find((a) => route === 'blog/' + a.slug)
  if (route === 'blog' || article)
    return (
      <div className="pz-public">
        <PageHeader data={view} />
        <Blog article={article} scanner={view.scannerEnabled} />
        <Institution data={view} />
      </div>
    )
  if (route === 'contato')
    return <Contact data={view} journey={journey} load={load} reload={reload} />
  if (route === 'privacidade') return <Privacy data={view} />
  if (route === 'scanner') {
    if (load.startsWith('Carregando'))
      return (
        <div className="pz-public">
          <main className="pz-wrap pz-closed" role="status">
            Carregando…
          </main>
        </div>
      )
    if (view.scannerEnabled) return <FullScanner data={view} journey={journey} />
    if (!data)
      return (
        <div className="pz-public">
          <PageHeader data={view} />
          <main className="pz-wrap pz-policy">
            <h1>Não foi possível abrir o simulador.</h1>
            <button className="pz-sun" onClick={reload}>
              Tentar novamente
            </button>
          </main>
        </div>
      )
    return <SearchRedirect target={contextLink('/' + (journey?.[0] || 'preparar-compra'))} />
  }
  if (route && !paths.some((p) => p[0] === route))
    return (
      <div className="pz-public">
        <PageHeader data={view} />
        <main className="pz-wrap pz-policy">
          <h1>Página não encontrada</h1>
          <a className="pz-sun" href="/">
            Voltar ao guia <ArrowRight size={18} />
          </a>
        </main>
      </div>
    )
  return <Site key={view.parameters?.version} data={view} load="" reload={reload} />
}

function PageHeader({ data }: { data: PublicData }) {
  return (
    <header className="pz-head">
      <div className="pz-wrap">
        <a className="pz-logo" href={contextLink('/')}>
          <img src={logo} alt="" />
          <span>{brand(data)}</span>
        </a>
        <a className="pz-call" href={contextLink('/')}>
          <ArrowLeft size={17} /> Voltar ao guia
        </a>
      </div>
    </header>
  )
}

function Contact({
  data,
  journey,
  load,
  reload,
}: {
  data: PublicData
  journey?: string[]
  load: string
  reload: () => void
}) {
  const info = data.institution || {}
  const digits = info.contactPhone?.replace(/\D/g, '') ?? ''
  const number = /^(?:55)?[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(digits)
    ? digits.length > 11
      ? digits
      : '55' + digits
    : ''
  const whatsapp = info.channel === 'WhatsApp' && number
  const email =
    info.contactEmail &&
    /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(info.contactEmail) &&
    info.contactEmail
  const back = () => location.assign(contextLink('/' + (journey?.[0] ?? '')))
  return (
    <div className="pz-public">
      <PageHeader data={data} />
      <main className="pz-wrap pz-contact">
        <div className="pz-intro">
          <span className="pz-tag">Contato · {journey?.[1] || brand(data)}</span>
          <h1>Vamos conversar?</h1>
          <p>
            Antes de conhecer os imóveis, queremos conhecer você. O que precisa mudar no seu próximo
            endereço?
          </p>
          {number && (
            <a
              className="pz-sun"
              href={whatsapp ? 'https://wa.me/' + number : 'tel:+' + number}
              rel="noreferrer"
            >
              {whatsapp ? 'Conversar pelo WhatsApp' : 'Ligar para a equipe'}{' '}
              <ArrowUpRight size={18} />
            </a>
          )}
          {email && (
            <p>
              <a href={'mailto:' + email}>{email}</a>
            </p>
          )}
          {info.hours && <p>{info.hours}</p>}
          <a className="pz-notice" href="/privacidade">
            Privacidade e atendimento <ArrowRight size={16} />
          </a>
        </div>
        <div className="pz-contact-panel">
          {data.captureEnabled ? (
            <Request
              pageName={journey?.[0] || 'contato'}
              intent={journey?.[1] || 'Encontrar imóvel'}
              brand={brand(data)}
              version={data.privacyVersion}
              operational
              back={back}
              done={back}
            />
          ) : load ? (
            <div role="status">
              {load.startsWith('Carregando') ? (
                'Consultando os canais de atendimento…'
              ) : (
                <>
                  <p>Não foi possível consultar os canais de atendimento.</p>
                  <button className="pz-sun" onClick={reload}>
                    Tentar novamente
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              <h2>Prepare a conversa</h2>
              <p>
                {number || email
                  ? 'Escolha um dos canais disponíveis para falar com a equipe.'
                  : 'O atendimento online está indisponível no momento. Enquanto isso, escolha o que você quer planejar.'}
              </p>
              <nav aria-label="Guias para a conversa">
                {paths.map(([slug, label]) => (
                  <a href={contextLink('/' + slug)} key={slug}>
                    {label}
                    <ArrowRight size={18} />
                  </a>
                ))}
              </nav>
            </>
          )}
        </div>
      </main>
      <Institution data={data} />
    </div>
  )
}

function Privacy({ data }: { data: PublicData }) {
  useEffect(() => {
    const section = location.hash.slice(1)
    if (section) document.getElementById(section)?.scrollIntoView()
  }, [data])
  return (
    <div className="pz-public">
      <PageHeader data={data} />
      <main className="pz-wrap pz-policy">
        <h1>{privacyTitle}</h1>
        <small>Versão {data.privacyVersion || privacyVersion}</small>
        {data.institution?.privacyText && (
          <section>
            <h2>Atendimento aos titulares</h2>
            <p>{data.institution.privacyText}</p>
          </section>
        )}
        {data.institution?.privacyEmail && (
          <p>Contato de privacidade · {data.institution.privacyEmail}</p>
        )}
        {privacySections
          .filter(({ title }) => data.scannerEnabled || !title.includes('Scanner'))
          .map(({ title, text }) => (
            <section
              key={title}
              id={
                title.startsWith('Dados')
                  ? 'dados'
                  : title.includes('direitos')
                    ? 'direitos'
                    : undefined
              }
            >
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        <section id="navegacao">
          <h2>Navegação e armazenamento</h2>
          <p>
            Você pode consultar os guias sem cadastro. Ao enviar um pedido pelo formulário, o portal
            guarda na sessão do navegador uma referência temporária para ajudar a evitar
            duplicidades.
          </p>
        </section>
        <section id="uso">
          <h2>Uso do portal</h2>
          <p>
            Os guias têm finalidade informativa. Confirme com a equipe os valores, as condições e a
            disponibilidade antes de tomar uma decisão. Uma solicitação de atendimento não reserva
            um imóvel.
          </p>
        </section>
        <a className="pz-sun" href={contextLink('/contato')}>
          Contato <ArrowRight size={18} />
        </a>
      </main>
      <Institution data={data} />
    </div>
  )
}
function SearchRedirect({ target }: { target: string }) {
  useEffect(() => {
    location.replace(target)
  }, [target])
  return <a href={target}>Planejar a busca</a>
}
function Site({ data, load, reload }: { data: PublicData; load: string; reload: () => void }) {
  const operational = data?.operational ?? true
  const offers = data?.offers || []
  const available = offers.length > 0
  const capture = data.captureEnabled
  const info = data.institution || {}
  const scanner = data?.scannerEnabled === true
  const pathname = location.pathname.split('/')[1]
  const initial = paths.find((x) => x[0] === pathname)
  const [page, setPage] = useState(initial)
  const [menu, setMenu] = useState(false)
  const [intent, setIntent] = useState(initial?.[1] || 'Encontrar imóvel')
  const [flow, setFlow] = useState('')
  const [message, setMessage] = useState('')
  const [plan, setPlan] = useState<Plan>()
  const [offer, setOffer] = useState<Row>()
  const [region, setRegion] = useState('')
  const [rooms, setRooms] = useState('')
  const [active, select] = useState('Tatuapé')
  const dialog = useRef<HTMLDialogElement>(null)
  const [requestedRegion, requestRegion] = useState('')
  const [requestedRooms, requestRooms] = useState('')
  useEffect(() => {
    if (!load && ['#imoveis', '#metodo', '#busca', '#bairros', '#jornadas'].includes(location.hash))
      jump(
        ['#imoveis', '#busca'].includes(location.hash)
          ? available
            ? 'imoveis'
            : capture
              ? 'busca'
              : 'bairros'
          : location.hash.slice(1),
      )
  }, [load, available, capture])
  useEffect(() => {
    if (flow === 'contact' && !capture) {
      setFlow('')
      return
    }
    if (flow === 'scanner' && !scanner) {
      setFlow('contact')
      setPlan(undefined)
      return
    }
    if (!flow) dialog.current?.close()
    else {
      dialog.current?.showModal()
      dialog.current?.scrollTo(0, 0)
      dialog.current?.focus()
    }
  }, [flow, scanner, capture])
  function open(target: string, option?: Row, draft = '') {
    if (target === 'contact' && !capture) return
    requestRegion('')
    requestRooms('')
    setMessage(draft)
    setMenu(false)
    setOffer(option)
    setPlan(undefined)
    setIntent(page?.[1] || 'Encontrar imóvel')
    setFlow(target)
  }
  function navigate(next?: string[]) {
    setPage(next)
    setMenu(false)
    history.pushState(null, '', '/' + (next?.[0] || '') + location.search)
    window.scrollTo(0, 0)
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>('.pz-public main')?.focus({ preventScroll: true }),
    )
  }
  useEffect(() => {
    const sync = () => {
      setPage(paths.find((x) => '/' + x[0] === location.pathname))
      setMenu(false)
      setFlow('')
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    if (!menu) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false)
        document.querySelector<HTMLButtonElement>('.pz-menu')?.focus()
      }
    }
    document.querySelector<HTMLButtonElement>('.pz-head nav button')?.focus()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menu])
  function jump(id: string) {
    setMenu(false)
    const el = document.getElementById(id)
    if (el) {
      el.tabIndex = -1
      el.focus({ preventScroll: true })
      el.scrollIntoView()
    }
  }
  function seeOffers() {
    jump(available || load ? 'imoveis' : 'busca')
  }
  return (
    <div className="pz-public">
      <header className="pz-head">
        <div className="pz-wrap">
          <a
            className="pz-logo"
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate()
            }}
          >
            <img src={logo} alt="" />
            <span title={brand(data)}>{brand(data)}</span>
          </a>
          <nav className={menu ? 'expanded' : ''}>
            <button onClick={() => jump('bairros')}>Bairros</button>
            {(available || capture) && (
              <button onClick={seeOffers}>{available ? 'Imóveis' : 'Busca personalizada'}</button>
            )}
            {scanner && <a href={contextLink('/scanner', page?.[0])}>Simulador</a>}
            <a href={contextLink('/blog')}>Blog</a>
            <button onClick={() => jump('metodo')}>Método P.A.Z.</button>
            <button onClick={() => navigate(paths[3])}>Vender</button>
          </nav>
          {!capture && (
            <a className="pz-call" href={contextLink('/contato', page?.[0])}>
              Contato <ArrowUpRight size={18} />
            </a>
          )}
          {capture && (
            <button className="pz-call" onClick={() => open('contact')}>
              Fale conosco <ArrowUpRight size={18} />
            </button>
          )}
          <button
            aria-label="Menu"
            aria-expanded={menu}
            className="pz-menu"
            onClick={() => {
              setMenu(!menu)
            }}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main tabIndex={-1}>
        {page ? (
          <Journey
            key={page[0]}
            page={page}
            i={paths.indexOf(page)}
            open={(target, text) => open(target, undefined, text)}
            scanner={scanner}
            capture={capture}
            info={info}
            available={available}
            show={() => (page === paths[4] || !available ? jump('bairros') : seeOffers())}
            prepare={(text) => open('contact', undefined, text)}
          />
        ) : (
          <Cover
            plan={!capture && !scanner ? () => navigate(paths[4]) : undefined}
            active={active}
            select={select}
            open={open}
            scanner={scanner}
            capture={capture}
            info={info}
            available={available}
            show={() => (available ? seeOffers() : jump('bairros'))}
          />
        )}
        <nav id="jornadas" className="pz-paths" aria-label="Jornadas">
          <div className="pz-wrap">
            {paths.map((p, i) => {
              const Icon = [KeyRound, HousePlus, ChartNoAxesCombined, Signpost, CalendarDays][i]
              return (
                <a
                  key={p[0]}
                  href={'/' + p[0] + location.search}
                  aria-current={page === p ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    navigate(p)
                  }}
                >
                  <Icon />
                  {p[1]}
                  <ArrowUpRight size={19} />
                </a>
              )
            })}
          </div>
        </nav>
        {info.services && (
          <section className="pz-wrap pz-services">
            <h2>Serviços</h2>
            <p>{info.services}</p>
          </section>
        )}
        <Territory
          capture={capture}
          operational={operational}
          active={active}
          select={select}
          offers={offers}
          load={load}
          show={() => {
            if (!available) {
              open('contact', undefined, 'Quero conhecer opções em ' + active + '.')
              requestRegion(active)
              return
            }
            setRooms('')
            setRegion(offers.some((o) => o.region === active) ? active : '')
            seeOffers()
          }}
        />
        {!load && !available ? (
          capture && (
            <section id="busca" tabIndex={-1} className="pz-demand pz-wrap">
              <div>
                <span className="pz-tag">02 / Busca personalizada</span>
                <h2>O que faz um lugar dar certo para você?</h2>
              </div>
              <div>
                <p>
                  Um quarto a mais, um trajeto mais curto ou um valor que caiba no mês? Conte suas
                  prioridades. A equipe vai analisar o pedido e conversar sobre os próximos passos.
                </p>
                <button className="pz-sun" onClick={() => open('contact')}>
                  Pedir uma busca <ArrowRight size={17} />
                </button>
              </div>
            </section>
          )
        ) : (
          <Catalog
            capture={capture}
            scanner={scanner}
            operational={operational}
            rooms={rooms}
            setRooms={setRooms}
            offers={offers}
            load={load}
            reload={reload}
            region={region}
            setRegion={setRegion}
            open={(target, o, draft) => {
              open(target, o, draft)
              if (!o) {
                requestRegion(region)
                requestRooms(rooms)
              }
            }}
            explore={(v) => {
              select(v || 'Tatuapé')
              jump('bairros')
            }}
          />
        )}
        <Method available={available} open={open} scanner={scanner} capture={capture} />
      </main>
      <Institution data={data} />
      <dialog
        className={flow === 'scanner' ? 'pz-modal wide' : 'pz-modal'}
        ref={dialog}
        onCancel={() => setFlow('')}
        aria-label={flow === 'scanner' ? 'Scanner imobiliário' : 'Atendimento'}
      >
        <button className="pz-close" aria-label="Fechar" onClick={() => setFlow('')}>
          <X size={19} />
        </button>
        {(flow === 'scanner' || (flow === 'contact' && plan)) && (
          <div hidden={flow !== 'scanner'}>
            <span className="pz-tag">Scanner imobiliário · {intent}</span>
            <h2>Seu diagnóstico</h2>
            <p>
              Simule sem cadastro. Os valores iniciais são exemplos.{' '}
              {capture
                ? 'Seus valores só serão enviados se você autorizar.'
                : 'Seus valores ficam só nesta página.'}
            </p>
            {offer && <OfferContext offer={offer} />}
            <ScannerForm
              parameters={data.parameters}
              readOnly={!capture}
              listedPrice={offer?.price}
              initial={
                plan ||
                (offer
                  ? {
                      ...basePlan,
                      propertyValue: offer.price,
                      downPayment: Math.min(basePlan.downPayment, offer.price),
                    }
                  : undefined)
              }
              label="Solicitar atendimento"
              onSave={(p) => {
                setPlan(p)
                setFlow('contact')
              }}
            />
          </div>
        )}
        {capture && flow === 'contact' && (
          <Request
            message={message}
            defaultRegion={requestedRegion}
            defaultRooms={requestedRooms}
            version={data.privacyVersion}
            parameterVersion={data.parameters?.version}
            brand={brand(data)}
            pageName={page?.[0] || 'inicio'}
            operational={operational}
            intent={intent}
            plan={scanner ? plan : undefined}
            offer={offer}
            back={() => setFlow(plan ? 'scanner' : '')}
            done={() => setFlow('')}
          />
        )}
      </dialog>
    </div>
  )
}
