import { useId } from 'react'
import { ArrowRight, Footprints, TrainFront, Crosshair } from 'lucide-react'
import type { Row } from '../shared'

const zones = [
  [
    'Tatuapé',
    15,
    65,
    'Comércio a pé',
    'Percorra o caminho entre o imóvel e as lojas que você mais frequenta. Observe as travessias e o movimento à noite.',
    'Compare os acessos à estação Tatuapé pelo lado do seu destino.',
  ],
  [
    'Penha',
    40,
    35,
    'Ruas e relevo',
    'Caminhe pelo centro da Penha até a praça da igreja. As subidas fazem sentido para quem vai dividir a casa com você?',
    'Teste a ligação entre a estação Penha-Lojas Besni e o endereço no horário da volta.',
  ],
  [
    'Vila Matilde',
    62,
    57,
    'Vida de bairro',
    'Visite o comércio perto de casa no sábado e em um dia útil. Compare barulho e serviços a pé.',
    'Confira a caminhada até a estação Vila Matilde, incluindo as travessias.',
  ],
  [
    'Itaquera',
    84,
    26,
    'Rotina em dias de evento',
    'Compare o movimento em dia de jogo e em uma tarde comum antes de escolher a rua.',
    'Trace o percurso até Corinthians-Itaquera e confira se vai precisar de ônibus.',
  ],
] as const
export function Chart({
  active,
  select,
  mini = false,
}: {
  active: string
  select: (v: string) => void
  mini?: boolean
}) {
  const id = useId()
  return (
    <div className={'pz-chart' + (mini ? ' small-map' : '')}>
      <svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {[18, -36, 62].map((angle, i) => (
            <pattern
              key={i}
              id={id + i}
              width="117"
              height="90"
              patternUnits="userSpaceOnUse"
              patternTransform={'rotate(' + angle + ')'}
            >
              <rect width="117" height="90" fill="var(--sky)" />
              <path d="M0 2H117M2 0V90M58 0V90M0 48H117" stroke="#fffdf8" strokeWidth="5" />
              <path
                d="M17 4V90M38 4V90M93 4V48M0 27H117M0 72H117M84 48V90"
                stroke="#769eaf"
                strokeWidth="1"
              />
            </pattern>
          ))}
        </defs>
        <rect width="600" height="420" fill={'url(#' + id + '0)'} />
        <path d="M0 12L150 74L308 319L252 420H0Z" fill={'url(#' + id + '1)'} />
        <path d="M410 0L320 260L520 420H600V0Z" fill={'url(#' + id + '2)'} />
        <path
          d="M20 40L130 84L106 134L75 120L63 141L0 116ZM378 334L429 303L478 345L423 391ZM497 53L529 0H584L533 75Z"
          stroke="#6a9773"
          fill="var(--green)"
        />
        <path
          d="M-10 0L153 68L310 318L250 430M410 0L320 260L530 430M0 368L316 268L628 295M140 450L398 -40"
          stroke="var(--paper)"
          strokeWidth="10"
          fill="none"
        />
        <path
          d="M-10 178 Q98 194 187 71 T414 38 T630 18"
          fill="none"
          stroke="#599dbe"
          strokeWidth="17"
        />
        <path
          d="M-10 178 Q98 194 187 71 T414 38 T630 18"
          fill="none"
          stroke="var(--ink)"
          strokeDasharray="6 5"
        />
        <g strokeLinejoin="round" fill="none" stroke="var(--ink)" strokeWidth="10">
          {[10, 6].map((w) => (
            <path
              key={w}
              strokeWidth={w}
              stroke={w === 10 ? 'var(--ink)' : 'var(--red)'}
              d="M-10 320L90 273H152L240 147H281L372 239H432L504 109H555L620 39"
            />
          ))}
        </g>
        {mini &&
          zones.map(([name, x, y]) => (
            <circle
              key={name}
              cx={x + '%'}
              cy={y + '%'}
              r={name === active ? 22 : 12}
              stroke="var(--ink)"
              strokeWidth="6"
              fill={name === active ? 'var(--sun)' : 'var(--paper)'}
            />
          ))}
      </svg>
      {!mini &&
        zones.map(([name, x, y]) => (
          <button
            key={name}
            style={{ left: x + '%', top: y + '%' }}
            aria-pressed={active === name}
            onClick={() => select(name)}
          >
            {name}
          </button>
        ))}
    </div>
  )
}
export function Territory({
  active,
  select,
  offers,
  show,
  load,
  capture,
  operational = false,
}: {
  active: string
  select: (v: string) => void
  offers: Row[]
  capture: boolean
  operational?: boolean
  show: () => void
  load: string
}) {
  const zone = zones.find((z) => z[0] === active)
  const nearby = offers.filter((o) => o.region === active)
  const n = nearby.length
  const prices = nearby.map((o) => o.price)
  const fmt = (price: number) =>
    price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  return (
    <section id="bairros" className="pz-wrap pz-zone" tabIndex={-1}>
      <span className="pz-tag">01 / Guia de bairros</span>
      <h2>A Zona Leste no seu ritmo.</h2>
      <div className="pz-atlas">
        <Chart active={active} select={select} />
        <div className="pz-guide">
          <div key={active} aria-live="polite">
            <span className="pz-tag">
              <Crosshair size={16} />
              {zone?.[3] || 'Roteiro de visita'}
            </span>
            <h3>{active}</h3>
            {!load && offers.length > 0 && (
              <strong className="pz-range">
                {n
                  ? (operational ? 'Ofertas publicadas · ' : 'Carteira demonstrativa · ') +
                    fmt(Math.min(...prices)) +
                    (Math.min(...prices) !== Math.max(...prices)
                      ? ' a ' + fmt(Math.max(...prices))
                      : '')
                  : 'Sem ofertas publicadas neste bairro'}
              </strong>
            )}
            <p>
              <Footprints />
              {zone?.[4] ||
                'Visite a rua em horários diferentes. Verifique iluminação, movimento e serviços.'}
            </p>
            <p>
              <TrainFront />
              {zone?.[5] || 'Refaça o trajeto até o trabalho em horário de pico.'}
            </p>
          </div>
          {(capture || offers.length > 0) && (
            <button className="pz-sun" onClick={show}>
              {!load && !offers.length
                ? 'Buscar em ' + active
                : load
                  ? 'Consultar imóveis'
                  : n
                    ? 'Ver ' + n + (n === 1 ? ' imóvel' : ' imóveis') + ' em ' + active
                    : 'Consultar outras opções'}{' '}
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>
      <small>
        Mapa ilustrativo, sem escala. A linha conecta os roteiros de visita e não representa
        transporte público.
      </small>
    </section>
  )
}
