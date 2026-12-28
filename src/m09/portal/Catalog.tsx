import { memo, useEffect, useLayoutEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  CarFront,
  Check,
  ChevronDown,
  Columns2,
  MapPin,
  Plus,
  Ruler,
  ScanLine,
  X,
} from 'lucide-react'
import type { Row } from '../shared'
import './catalog.css'

type Props = {
  capture: boolean
  scanner: boolean
  operational?: boolean
  offers: Row[]
  load: string
  reload: () => void
  region: string
  rooms: string
  setRooms: (s: string) => void
  setRegion: (s: string) => void
  open: (target: string, offer?: Row, draft?: string) => void
  explore: (region: string) => void
}
const price = (v: number) =>
  v.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
  })
const date = (s: string) =>
  s
    ? new Date(s.length === 10 ? s + 'T12:00:00-03:00' : s).toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
      })
    : 'A confirmar'
const area = (o: Row) =>
  o.area > 0 ? Number(o.area).toLocaleString('pt-BR') + ' m²' : 'A confirmar'
const unit = (o: Row) =>
  o.project && o.code && o.title === o.project + ' · ' + o.code ? o.project : o.title
const zone = (o: Row) => o.region || 'A confirmar'
function term(o: Row) {
  if (o.days == null) return 'A confirmar'
  if (!o.days) return 'Imediato, a confirmar'
  if (o.days >= 90 && o.days % 30 === 0) return o.days + ' dias (≈ ' + o.days / 30 + ' meses)'
  return o.days + (o.days === 1 ? ' dia' : ' dias')
}
const plan = (o: Row) =>
  o.plan === 'padrao' ? 'Padrão' : o.plan === 'a_vista' ? 'À vista' : 'A confirmar'
const valueM2 = (o: Row) => (o.area > 0 ? price(Math.round(o.price / o.area)) : 'A confirmar')
const facts = [
  ['Bairro', zone],
  ['Área', area],
  ['Dormitórios', (o: Row) => o.rooms ?? 'A confirmar'],
  ['Vagas', (o: Row) => o.parking ?? 'A confirmar'],
  ['Prazo informado', term],
  ['Plano', plan],
  ['R$/m² aprox.', valueM2],
  ['Atualização', (o: Row) => date(o.updatedAt)],
  ['Validade', (o: Row) => date(o.validUntil)],
] as const
const disclaimer =
  'O prazo informado pode diferir da data de mudança. Confirme o estágio da obra, a ocupação, o preço e a disponibilidade com a equipe.'
// Compara só os dados publicados e só destaca extremos únicos.
function distinction(o: Row, offers: Row[]) {
  if (offers.length < 2) return
  const others = offers.filter((a) => a.id !== o.id)
  if (others.every((a) => a.price > o.price)) return 'Menor preço entre os imóveis publicados.'
  if (o.area > 0 && others.every((a) => a.area > 0 && a.area < o.area))
    return 'Maior área entre os imóveis publicados.'
  if (o.days != null && others.every((a) => a.days > o.days))
    return 'Menor prazo informado entre os imóveis publicados.'
  if (o.area > 0 && others.every((a) => a.area > 0 && a.price / a.area > o.price / o.area))
    return 'Menor valor por m² entre os imóveis publicados.'
}
const series = (count: number) => Array.from({ length: count }, (_, i) => i)

// Quatro gravuras axonométricas. Sem atribuir à unidade uma fachada ou vista reais.
function Drawing({ o }: { o: Row }) {
  const id = useId().replaceAll(':', '')
  const demo = ['74', '81', '204', '102'].indexOf(String(o.code))
  const i = demo >= 0 ? demo : [...String(o.id)].reduce((n, c) => (n + c.charCodeAt(0)) % 4, 0)
  const [sky, sun, accent] = [
    ['#d1e6ec', '#f5b946', '#d56850'],
    ['#f3d9bf', '#e95742', '#718c85'],
    ['#c4d4bf', '#ffe89d', '#f2bd4f'],
    ['#bfd8e6', '#ffdf73', '#89a4b3'],
  ][i]
  const ink = '#102d43',
    light = '#fffaf0'
  const facade = (x: number, y: number, width: number, side: number, style: number, floors = 8) => {
    const ceiling = floors * 34
    const grid = style === 1 ? 4 : 3
    const bay = (width - 14) / grid
    const sideId = 'side' + id + '-' + x
    const slope = 0.19 + i * 0.02
    return (
      <g transform={'translate(' + x + ' ' + y + ')'} stroke={ink} strokeWidth="1.6">
        <g transform={'matrix(1 ' + slope + ' 0 1 0 0)'}>
          <rect width={width} height={ceiling} fill={style === 1 ? accent : light} />
          {series(floors).map((f) => (
            <g transform={'translate(0 ' + f * 34 + ')'} key={f}>
              <rect x="5" y="6" width={width - 10} height="24" fill={style === 1 ? light : ink} />
              {series(grid).map((b) => (
                <g transform={'translate(' + (7 + b * bay) + ' 8)'} key={b}>
                  <rect
                    width={bay - 4}
                    height={19}
                    fill={style === 1 ? ink : (f + b) % 3 === 0 ? sky : '#78949d'}
                  />
                  <path d={'M' + bay * 0.47 + ' 0v19'} />
                  {(b + f) % 3 === 0 && (
                    <path
                      d={'M0 0h' + (bay - 3) + 'v3L0 12z'}
                      fill={ink}
                      opacity=".5"
                      stroke="none"
                    />
                  )}
                </g>
              ))}
              {style !== 1 && (
                <>
                  <rect
                    x="-2"
                    y={style === 2 ? 21 : 26}
                    height={style === 2 ? 10 : 5}
                    width={width + 4}
                    fill={style === 2 && f % 2 === 1 ? accent : light}
                  />
                  <path d={'M0 18H' + width} strokeWidth="2" />
                  <path
                    d={series(Math.floor(width / 8))
                      .map((b) => 'M' + (4 + b * 8) + ' 18v' + (style === 2 ? 3 : 8))
                      .join('')}
                    strokeWidth="1"
                  />
                </>
              )}
            </g>
          ))}
          {style === 3 && <rect x={width * 0.61} y="0" width="14" height={ceiling} fill={accent} />}
          <rect x="-2" y="-2" width={width + 3} height="6" fill={light} />
        </g>
        <g transform="matrix(-1 .33 0 1 0 0)">
          <rect width={side} height={ceiling} fill={style === 1 ? light : accent} />
          <rect width={side} height={ceiling} fill={'url(#h' + id + ')'} stroke="none" />
          <defs>
            <g id={sideId}>
              {series(3).map((b) => (
                <g key={b}>
                  <rect
                    x={6 + (b * (side - 7)) / 3}
                    y="8"
                    height="18"
                    width={(side - 7) / 3 - 6}
                    fill={ink}
                  />
                  <rect
                    x={8 + (b * (side - 7)) / 3}
                    y="10"
                    height="14"
                    width={(side - 7) / 3 - 11}
                    fill={b === 1 ? sky : '#65818c'}
                    stroke="none"
                  />
                </g>
              ))}
              {(style === 3 || style === 0) && (
                <rect x="0" y="28" width={side} height="4" fill={light} />
              )}
            </g>
          </defs>
          {series(floors).map((f) => (
            <use href={'#' + sideId} key={f} y={f * 34} />
          ))}
          <rect x="0" y="-2" width={side} height="6" fill={light} />
        </g>
      </g>
    )
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 264"
      preserveAspectRatio="xMidYMin slice"
      className="cat-drawing"
    >
      <defs>
        <pattern id={'h' + id} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" stroke={ink} strokeWidth=".9" opacity=".6" />
        </pattern>
        <pattern id={'g' + id} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 32V0H32" fill="none" stroke={ink} strokeWidth=".6" opacity=".3" />
        </pattern>
      </defs>
      <rect width="400" height="264" fill={sky} />
      <rect width="400" height="264" fill={'url(#g' + id + ')'} />
      <circle cx={i % 2 ? 310 : 87} cy={77 + i * 8} r="46" fill={sun} />
      <path
        d="M0 203V170H18V142H43V165H78V149H97V203H264V168H313V186H335V142H358V117H387V163H400V264H0"
        fill={light}
        stroke={ink}
        strokeWidth=".9"
      />
      <path d="M25 72h37m-24 9h39m243-22h40m-72 9h62" stroke={ink} strokeWidth=".9" />
      {i === 0 && (
        <>
          {facade(288, 74, 93, 52, 1)}
          {facade(148, 36, 138, 65, 0)}
        </>
      )}
      {i === 1 && (
        <>
          {facade(91, 126, 81, 55, 0)}
          {facade(215, 22, 88, 70, 1)}
          {facade(164, 82, 91, 66, 2)}
        </>
      )}
      {i === 2 && (
        <>
          {facade(299, 47, 92, 75, 3)}
          {facade(191, 85, 144, 90, 2)}
        </>
      )}
      {i === 3 && (
        <>
          {facade(131, 66, 71, 71, 1)}
          {facade(212, 37, 82, 66, 3)}
          {facade(321, 133, 75, 55, 0)}
        </>
      )}
      {[12, 48, 363, 395].map((x, b) => (
        <g transform={'translate(' + x + ' ' + (240 - (((b + 2 * i) * 13) % 35)) + ')'} key={b}>
          <path
            d="M-32 5Q-42-16-20-21Q-10-55 14-32Q38-32 34-8Q58 22 12 29L-20 30Q-53 24-32 5"
            stroke={ink}
            strokeWidth="1.6"
            fill={b % 2 ? '#a9c7ac' : '#649478'}
          />
          <path d="M0 55V-19M0 3L17-10M0 17L-21-1" stroke={ink} fill="none" strokeWidth="2" />
        </g>
      ))}
    </svg>
  )
}
const Picture = memo(function Picture({ o }: { o: Row }) {
  const [broken, failed] = useState(false)
  return (
    <div className="cat-picture">
      {o.photoId && !broken ? (
        <img
          src={'/api/photo/' + encodeURIComponent(o.photoId)}
          loading="lazy"
          alt={o.title}
          onError={() => failed(true)}
        />
      ) : (
        <>
          <Drawing o={o} />
          <small>Ilustração</small>
        </>
      )}
    </div>
  )
})

function Overlay({
  children,
  title,
  close,
}: {
  children: React.ReactNode
  title: string
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="cat-sheet"
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div>
        <div className="cat-top">
          <span>{title}</span>
          <button aria-label={'Fechar'} onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

const pickKey = 'paz.compare.m03'
type Picked = { id: string; version: string }
function savedPicks(): Picked[] {
  try {
    const value = JSON.parse(sessionStorage.getItem(pickKey) || '[]')
    if (
      Array.isArray(value) &&
      value.length <= 2 &&
      new Set(value.map((v) => v.id)).size === value.length &&
      value.every((v) => typeof v.id === 'string' && typeof v.version === 'string')
    )
      return value
  } catch {}
  return []
}
export default function Catalog({
  rooms,
  setRooms,
  offers,
  capture,
  scanner,
  operational = false,
  load,
  reload,
  region,
  setRegion,
  open,
  explore,
}: Props) {
  const [order, sort] = useState('')
  const [picks, keep] = useState(savedPicks)
  const [changed, notice] = useState(false)
  const selection = picks.map((p) => p.id)
  function select(ids: string[]) {
    const next = ids.flatMap((id) => {
      const match = offers.find((o) => o.id === id)
      return match ? [{ id, version: match.versionId || '' }] : []
    })
    keep(next)
    try {
      if (!next.length) sessionStorage.removeItem(pickKey)
      else sessionStorage.setItem(pickKey, JSON.stringify(next))
    } catch {}
  }
  useEffect(() => {
    if (load) return
    const current = picks.filter((p) =>
      offers.some((o) => o.id === p.id && (o.versionId || '') === p.version),
    )
    if (current.length !== picks.length) {
      select(current.map((p) => p.id))
      notice(true)
      show(null)
    }
  }, [offers, load])
  const [panel, show] = useState<{ offer?: Row } | null>(null)
  const repeated = new Set<string>()
  const seen = new Set<string>()
  for (const o of offers) {
    if (seen.has(unit(o))) repeated.add(unit(o))
    seen.add(unit(o))
  }
  const name = (o: Row) => (repeated.has(unit(o)) ? o.title : unit(o))
  const choices = selection.flatMap((id) => offers.filter((o) => o.id === id))
  const visible = offers.filter(
    (o) => (!region || o.region === region) && (!rooms || o.rooms >= +rooms),
  )
  if (order === 'low') visible.sort((a, b) => a.price - b.price)
  if (order === 'area') visible.sort((a, b) => (b.area || 0) - (a.area || 0))
  if (order === 'time') visible.sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity))
  const withoutRooms = offers.filter((o) => !region || o.region === region).length
  const withoutRegion = offers.filter((o) => !rooms || o.rooms >= +rooms).length
  const criteria = [
    region,
    rooms && 'pelo menos ' + rooms + (rooms === '1' ? ' dormitório' : ' dormitórios'),
  ]
    .filter(Boolean)
    .join(', ')
  const [limit, more] = useState(12)
  const clear = () => {
    setRegion('')
    setRooms('')
    sort('')
  }
  const close = () => show(null)
  const act = (target: string, o?: Row) => {
    close()
    open(target, o)
  }
  const compare = (o: Row) => {
    const chosen = selection.includes(o.id)
    const full = choices.length >= 2 && !chosen
    return (
      <button
        type="button"
        className="cat-toggle"
        aria-pressed={chosen}
        aria-label={(chosen ? 'Na comparação, retirar ' : 'Comparar ') + o.title}
        disabled={full}
        onClick={() =>
          select(chosen ? selection.filter((x) => x !== o.id) : [...choices.map((c) => c.id), o.id])
        }
      >
        {chosen ? <Check size={15} /> : <Plus size={15} />}
        {chosen ? 'Na comparação' : 'Comparar'}
      </button>
    )
  }
  const actions = (o: Row) => (
    <div className="cat-actions">
      {capture && (
        <button className="cat-interest" onClick={() => act('contact', o)}>
          Tenho interesse <ArrowUpRight size={16} />
        </button>
      )}
      {scanner && (
        <button className="cat-scan" onClick={() => act('scanner', o)}>
          <ScanLine size={16} /> Simular
        </button>
      )}
    </div>
  )
  const single = panel?.offer
  const reason = single && distinction(single, offers)
  return (
    <section id="imoveis" tabIndex={-1} className="cat" aria-labelledby="cat-title">
      <div className="pz-wrap">
        <div className="cat-heading">
          <div>
            <span className="cat-label">02 / Curadoria</span>
            <h2 id="cat-title">Imóveis em foco</h2>
          </div>
          <div className="cat-filters">
            <label>
              <MapPin size={16} />
              <select
                aria-label="Bairro"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                <option value="">Todos os bairros</option>
                {[...new Set([region, ...offers.map((o) => o.region)].filter(Boolean))].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            <label>
              <BedDouble size={16} />
              <select
                aria-label="Dormitórios"
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
              >
                <option value="">Dormitórios</option>
                {[1, 2, 3, 4].map((n) => (
                  <option value={n} key={n}>
                    {n}+ dorm.
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            <label>
              <select
                aria-label="Ordenar imóveis"
                value={order}
                onChange={(e) => sort(e.target.value)}
              >
                <option value="">Ordenar por</option>
                <option value="low">Menor preço</option>
                <option value="area">Maior área</option>
                <option value="time">Menor prazo</option>
              </select>
              <ChevronDown size={15} />
            </label>
          </div>
        </div>
        <div className="cat-count">
          <span role="status">
            {load || (visible.length === 1 ? '1 oferta' : visible.length + ' ofertas')}{' '}
            {!load && (operational ? '· Carteira publicada' : '· Carteira de demonstração')}
          </span>
          {(rooms || region || order) && (
            <button onClick={clear}>
              Limpar filtros <X size={15} />
            </button>
          )}
        </div>
        {load ? (
          <div className="cat-empty">
            {load.startsWith('Não') ? (
              <button onClick={reload}>Tentar novamente</button>
            ) : (
              <div className="cat-progress" />
            )}
          </div>
        ) : (
          <>
            {changed && (
              <p className="cat-update" role="status">
                Uma seleção mudou de versão ou saiu da vitrine. Confira as condições atuais antes de
                escolher novamente. <button onClick={() => notice(false)}>Entendi</button>
              </p>
            )}
            {choices.length > 0 && (
              <div className="cat-pick">
                <span aria-live="polite">
                  <Columns2 size={18} />
                  {choices.length === 1 ? 'Escolha mais um imóvel' : 'Dois imóveis selecionados'}
                </span>
                {choices.map((o) => (
                  <button
                    key={o.id}
                    aria-label={'Remover ' + o.title}
                    onClick={() => select(selection.filter((id) => id !== o.id))}
                  >
                    {name(o)} <X size={14} />
                  </button>
                ))}
                {choices.length === 2 && (
                  <button onClick={() => show({})}>
                    Comparar agora <ArrowRight size={16} />
                  </button>
                )}
              </div>
            )}
            {choices.length > 0 && (
              <div className="cat-resume">
                <small>Sua seleção fica nesta aba. Remova pelo nome do imóvel.</small>
                <button onClick={() => select([])}>Limpar seleção</button>
              </div>
            )}
            {!visible.length ? (
              <div className="cat-empty">
                <strong>Nenhum imóvel neste recorte.</strong>
                <p>
                  {criteria
                    ? 'Seu filtro inclui ' + criteria + '.'
                    : 'Não há ofertas publicadas neste momento.'}{' '}
                  {capture && 'Podemos buscar opções com você.'}
                </p>
                <div className="cat-relax">
                  {rooms && withoutRooms > 0 && (
                    <button onClick={() => setRooms('')}>
                      Qualquer número de dormitórios ({withoutRooms})
                    </button>
                  )}
                  {region && withoutRegion > 0 && (
                    <button onClick={() => setRegion('')}>
                      Incluir outros bairros ({withoutRegion})
                    </button>
                  )}
                </div>
                {capture && (
                  <button
                    onClick={() =>
                      open(
                        'contact',
                        undefined,
                        criteria
                          ? 'Procuro um imóvel com estes critérios de busca — ' + criteria + '.'
                          : '',
                      )
                    }
                  >
                    Pedir uma busca <ArrowRight size={16} />
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="cat-grid" data-size={visible.length}>
                  {visible.slice(0, limit).map((o) => (
                    <article key={o.id} className="cat-entry">
                      <button
                        className="cat-view"
                        onClick={() => show({ offer: o })}
                        title={'Conhecer ' + o.title}
                      >
                        <Picture o={o} />
                        <span className="cat-place">
                          {zone(o)} <ArrowUpRight size={19} />
                        </span>
                        <strong>{name(o)}</strong>
                      </button>
                      <div className="cat-spec">
                        {o.area > 0 && (
                          <span>
                            <Ruler size={16} />
                            {area(o)}
                          </span>
                        )}
                        {o.rooms != null && (
                          <span>
                            <BedDouble size={16} />
                            {o.rooms} dorm.
                          </span>
                        )}
                        {o.parking != null && (
                          <span>
                            <CarFront size={16} />
                            {o.parking} {o.parking === 1 ? 'vaga' : 'vagas'}
                          </span>
                        )}
                      </div>
                      <p className="cat-amount">{price(o.price)}</p>
                      <p className="cat-term">Prazo de tabela · {term(o)}</p>
                      {visible.length <= 2 && (
                        <p className="cat-note">
                          {o.code ? 'Unidade ' + o.code + ' · ' : ''}
                          {valueM2(o)}
                          {o.area > 0 ? ' por m²' : ''} · Plano {plan(o).toLocaleLowerCase('pt-BR')}
                          <br />
                          Prazo de mudança a confirmar.
                        </p>
                      )}
                      {actions(o)}
                      <div className="cat-bottom">
                        <button onClick={() => show({ offer: o })}>
                          Ver ficha <ArrowRight size={15} />
                        </button>
                        {offers.length > 1 && compare(o)}
                      </div>
                    </article>
                  ))}
                </div>
                {visible.length > limit && (
                  <button className="cat-more" onClick={() => more(limit + 12)}>
                    Mostrar mais imóveis ({visible.length - limit} restantes)
                  </button>
                )}
                {visible.length === 1 && offers.length > 1 && (
                  <button className="cat-more" onClick={clear}>
                    Ampliar busca para comparar
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
      {panel && (
        <Overlay
          key={single?.id || 'compare'}
          title={single ? 'Ficha do imóvel' : 'Comparar imóveis'}
          close={close}
        >
          {single ? (
            <div className="cat-detail">
              <div>
                <Picture o={single} />
                <p className="cat-label">
                  {single.code ? 'Unidade ' + single.code : 'Oferta'} · Disponível na tabela
                </p>
                {reason && <p className="cat-reason">{reason}</p>}
              </div>
              <div>
                <h3>{unit(single)}</h3>
                <p className="cat-amount">{price(single.price)}</p>
                <dl>
                  {facts.map(([k, fn]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{fn(single)}</dd>
                    </div>
                  ))}
                </dl>
                <p>{disclaimer}</p>
                {actions(single)}
                <div className="cat-bottom">
                  {single.region && (
                    <button
                      onClick={() => {
                        close()
                        explore(single.region)
                      }}
                    >
                      Explorar o bairro <ArrowUpRight size={16} />
                    </button>
                  )}
                  {offers.length > 1 && compare(single)}
                </div>
              </div>
            </div>
          ) : (
            <div className="cat-comparison">
              <div className="cat-header">
                {choices.length === 2 && (
                  <div className="cat-difference">
                    <span className="cat-label">Diferença de preço</span>
                    <strong>{price(Math.abs(choices[0].price - choices[1].price))}</strong>
                    <p>
                      {choices[0].price === choices[1].price
                        ? 'Mesmo preço de tabela.'
                        : unit(choices[0].price < choices[1].price ? choices[0] : choices[1]) +
                          ' tem o menor preço de tabela.'}{' '}
                      Compare as condições de cada plano antes de escolher.
                    </p>
                  </div>
                )}
                <div className="cat-two">
                  {choices.map((o) => (
                    <div key={o.id}>
                      <Picture o={o} />
                      <h3>{unit(o)}</h3>
                      <p className="cat-amount">{price(o.price)}</p>
                    </div>
                  ))}
                </div>
              </div>
              {([['Unidade', (o: Row) => o.code || 'A confirmar'], ...facts] as const).map(
                ([label, get]) => (
                  <div
                    className="cat-trait"
                    data-different={choices.length === 2 && get(choices[0]) !== get(choices[1])}
                    key={label}
                  >
                    <p>
                      {label}
                      {choices.length === 2 && get(choices[0]) !== get(choices[1]) && (
                        <small> · Difere</small>
                      )}
                    </p>
                    <div className="cat-two">
                      {choices.map((o) => (
                        <strong key={o.id}>
                          <span className="cat-reader">
                            {o.title}, {label}{' '}
                          </span>
                          {get(o)}
                        </strong>
                      ))}
                    </div>
                  </div>
                ),
              )}
              <p>{disclaimer}</p>
              <div className="cat-two">
                {choices.map((o) => (
                  <button
                    key={o.id}
                    className="cat-interest"
                    aria-label={'Ver ficha de ' + o.title}
                    onClick={() => show({ offer: o })}
                  >
                    Ver ficha <ArrowRight size={16} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </Overlay>
      )}
    </section>
  )
}
