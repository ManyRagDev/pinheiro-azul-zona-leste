import { useState } from 'react'
import { ArrowRight, ArrowDown, ArrowUpRight, MapPin, Compass } from 'lucide-react'
import { Chart } from './Territory'
import cover from './arquitetura.webp'
import meeting from './blog-compra-imovel.webp'
type Action = (v: string) => void
type Features = {
  scanner: boolean
  available: boolean
  capture: boolean
  info: Record<string, string>
}
export function Cover({
  plan,
  scanner,
  capture,
  info,
  available,
  active,
  select,
  open,
  show,
}: Features & {
  plan?: () => void
  active: string
  select: Action
  open: Action
  show: () => void
}) {
  const [broken, failed] = useState('')
  const image =
    info.heroImage &&
    info.heroImage !== broken &&
    /^\/api\/brand\/[a-zA-Z0-9_-]+$/.test(info.heroImage)
      ? info.heroImage
      : ''
  const mode = new URLSearchParams(location.search).get('estudo')
  const study = mode === 'A' || mode === 'B' ? mode : 'C'
  return (
    <section className={'pz-wrap pz-hero study-' + study}>
      <div className="pz-lead">
        <span className="pz-tag">
          <MapPin size={18} />
          {info.region || 'Zona Leste · São Paulo'}
        </span>
        {info.headline ? (
          <h1 className="pz-headline">{info.headline}</h1>
        ) : (
          <h1>
            Seu próximo
            <br /> endereço
            <br /> começa com
            <br /> uma <em>boa decisão.</em>
          </h1>
        )}
        <p>
          {info.description ||
            'Antes de conhecer os imóveis, queremos conhecer você. Conte o que procura e vamos planejar o próximo passo.'}
        </p>
        <div className="pz-actions">
          {plan && (
            <button className="pz-sun" onClick={plan}>
              Planejar minha compra <ArrowRight size={19} />
            </button>
          )}
          {(capture || scanner) && (
            <button
              className="pz-sun"
              onClick={() =>
                open(capture && info.cta ? 'contact' : scanner ? 'scanner' : 'contact')
              }
            >
              {capture && info.cta
                ? info.cta
                : scanner
                  ? 'Fazer diagnóstico gratuito'
                  : 'Contar o que procuro'}{' '}
              <ArrowRight size={19} />
            </button>
          )}
          <button onClick={show}>
            {available ? 'Explorar imóveis' : 'Conhecer os bairros'} <ArrowDown size={18} />
          </button>
        </div>
      </div>
      {study === 'B' ? (
        <div>
          <Chart active={active} select={select} />
          <a href="#bairros" className="pz-tag">
            Mapa ilustrativo · Explorar {active} ↓
          </a>
        </div>
      ) : (
        <figure className="pz-photo">
          <img
            src={image || cover}
            onError={() => image && failed(image)}
            alt={
              image
                ? ''
                : 'Ilustração de edifício com varandas de concreto, cobogós de tijolo e árvores'
            }
          />
          {study === 'C' && (
            <a
              className="pz-inset"
              href="#bairros"
              aria-label="Explorar mapa ilustrativo da Zona Leste"
            >
              <Chart active={active} select={select} mini />
              <span>
                <Compass size={19} />
                Zona Leste <ArrowUpRight size={18} />
              </span>
            </a>
          )}
          {!image && <figcaption>Arquitetura ilustrativa</figcaption>}
        </figure>
      )}
    </section>
  )
}
const questions = [
  ['Por onde começar?', 'Valor para entrada', 'Reserva para despesas', 'Limite mensal'],
  ['O que vem primeiro?', 'Vender o atual', 'Comprar o próximo'],
  ['Qual é o objetivo?', 'Alugar', 'Revender', 'Uso futuro'],
  ['Para a conversa de avaliação', 'Área e planta', 'Fotos recentes', 'Prazo de mudança'],
  ['O que pesa mais agora?', 'Juntar a entrada', 'Organizar as contas', 'Escolher a hora'],
]
const notes = [
  [
    'Some os recursos que estarão disponíveis na assinatura.',
    'Separe os gastos da compra da sua reserva de emergência.',
    'Inclua condomínio e manutenção na conta do mês.',
  ],
  [
    'Avaliação → proposta → compra. Combine a entrega das chaves e preveja moradia temporária.',
    'Compra → mudança → venda. Confira se consegue manter as despesas dos dois imóveis durante a transição.',
  ],
  [
    'Compare despesas recorrentes e períodos sem inquilino.',
    'Confira custos de aquisição, conservação e saída.',
    'Compare o prazo de entrega com a data em que pretende ocupar o imóvel.',
  ],
  [
    'Confira a área na documentação do imóvel.',
    'Registre ambientes com luz natural e retire itens pessoais.',
    'Anote a partir de quando o imóvel pode ficar livre.',
  ],
  [
    'Separe a reserva de emergência. Defina um valor que consiga guardar mesmo nos meses mais apertados.',
    'Anote as parcelas que já paga. Calcule o que sobra depois das despesas da casa, do transporte e dos imprevistos.',
    'Escolha quando rever seu plano. Adiar a compra também é uma decisão possível.',
  ],
]
export function Journey({
  page,
  scanner,
  capture,
  info,
  available,
  prepare,
  i,
  open,
  show,
}: Features & {
  prepare: (text: string) => void
  page: string[]
  i: number
  open: (v: string, text: string) => void
  show: () => void
}) {
  const [choice, setChoice] = useState(0)
  const [ready, mark] = useState<number[]>([])
  const [title, ...options] = questions[i]
  const prompt = [
    'Estou planejando a primeira compra. Quais despesas devo separar além da entrada?',
    'Quero trocar de imóvel. Podemos analisar esta sequência? ' + options[choice] + '.',
    'Quero comparar opções para investir. Objetivo em avaliação: ' + options[choice] + '.',
    'Quero avaliar meu imóvel.' +
      (ready.length
        ? ' Já separei estes itens: ' + ready.map((j) => options[j]).join(', ') + '.'
        : ''),
    'Quero me preparar para comprar, sem pressa. Minha prioridade é ' +
      options[choice].toLowerCase() +
      '.',
  ][i]
  const simulate = scanner && i !== 3 && i !== 4
  return (
    <section className={'pz-wrap pz-journey path-' + i}>
      <div>
        <span className="pz-tag">
          {info.region || 'Zona Leste'} / {page[1]}
        </span>
        <h1>{page[2]}</h1>
        <p>{page[3]}</p>
        <div className="pz-actions">
          {(capture || simulate) && (
            <button
              className="pz-sun"
              onClick={() => (simulate ? open('scanner', prompt) : prepare(prompt))}
            >
              {!simulate && i !== 3
                ? [
                    'Conversar sobre a primeira compra',
                    'Conversar sobre a troca',
                    'Conversar sobre o investimento',
                    '',
                    'Montar um plano com a equipe',
                  ][i]
                : [
                    'Simular primeira compra',
                    'Planejar a troca',
                    'Simular aquisição',
                    'Pedir avaliação',
                  ][i]}
              <ArrowRight size={18} />
            </button>
          )}
          <button
            onClick={i === 3 ? () => document.getElementById('metodo')?.scrollIntoView() : show}
          >
            {i === 3
              ? 'Como trabalhamos'
              : !available || i === 4
                ? 'Conhecer os bairros'
                : 'Ver imóveis'}{' '}
            <ArrowUpRight size={18} />
          </button>
        </div>
        {((capture && simulate) || (i === 4 && scanner)) && (
          <button
            className="pz-ask"
            onClick={() => (i === 4 ? open('scanner', prompt) : prepare(prompt))}
          >
            {i === 4
              ? 'Simular sem compromisso'
              : 'Conversar sobre ' + ['a primeira compra', 'a troca', 'o investimento'][i]}{' '}
            <ArrowUpRight size={16} />
          </button>
        )}
      </div>
      <div className="pz-steps">
        <img src={page[4]} alt="" />
        <h2>{title}</h2>
        {i === 3 ? (
          <div className="pz-prep">
            {options.map((v, j) => (
              <label key={v}>
                <input
                  type="checkbox"
                  checked={ready.includes(j)}
                  onChange={(e) =>
                    mark(e.target.checked ? [...ready, j] : ready.filter((k) => k !== j))
                  }
                />
                <span>
                  <strong>{v}</strong> {notes[i][j]}
                </span>
              </label>
            ))}
            <span role="status">
              {ready.length} de 3 itens separados
              {capture && ' · Revise os itens na mensagem antes de enviar.'}
            </span>
          </div>
        ) : i === 0 ? (
          <div className="pz-prep">
            {options.map((v, j) => (
              <details key={v} open={j === 0}>
                <summary>
                  0{j + 1} / {v}
                </summary>
                <p>{notes[i][j]}</p>
              </details>
            ))}
          </div>
        ) : (
          <>
            <div>
              {options.map((v, j) => (
                <button key={v} aria-pressed={choice === j} onClick={() => setChoice(j)}>
                  {v}
                </button>
              ))}
            </div>
            <p aria-live="polite">{notes[i][choice]}</p>
          </>
        )}
      </div>
    </section>
  )
}
export function Method({
  available,
  open,
  scanner,
  capture,
}: {
  available: boolean
  open: Action
  scanner: boolean
  capture: boolean
}) {
  return (
    <section className="pz-method" id="metodo" tabIndex={-1}>
      <div className="pz-wrap">
        <span className="pz-tag">{available || capture ? '03' : '02'} / Como trabalhamos</span>
        <h2>Método P.A.Z.</h2>
        <div className="pz-route">
          {[
            [
              'Planejar',
              'Ouvimos sua história para entender a rotina, os recursos e o tempo de que você dispõe. Juntos definimos o que faz sentido agora.',
              'M4 56V4H87V56H43V31H4M65 4V25H87M15 18H33M24 9V27',
            ],
            [
              'Analisar',
              'Explicamos as possibilidades, os custos e os riscos. Comparamos trajetos, parcelas e prazos e apontamos o que ainda precisa de confirmação.',
              'M4 56V22L22 4H38V56ZM54 56V4H87V56ZM4 34H38M54 17H87M71 17V56',
            ],
            [
              'Zelar',
              'Revisamos a proposta juntos e acompanhamos a negociação, a entrega das chaves e as pendências do pós-venda.',
              'M4 56V24L45 4L87 24V56H4M20 35L37 48L68 19',
            ],
          ].map(([title, desc, d]) => (
            <article key={title}>
              <svg viewBox="0 0 94 63" aria-hidden="true">
                <path d={d} fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
        <div className="pz-values">
          <h3>O que esperar da equipe</h3>
          <dl>
            {[
              ['Acolhimento', 'Comece pela sua dúvida, mesmo se ainda não puder comprar.'],
              ['Educação', 'Entenda cada etapa antes de se comprometer.'],
              ['Transparência', 'Saiba o que é estimativa e o que já foi confirmado.'],
              ['Personalização', 'Escolha as prioridades da busca e como prefere conversar.'],
              [
                'Continuidade',
                capture
                  ? 'Retome o atendimento com seu protocolo, inclusive após a compra.'
                  : 'Conte com acompanhamento na negociação e depois da compra.',
              ],
            ].map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
        {capture && (
          <div className="pz-human">
            <img src={meeting} alt="" loading="lazy" />
            <div>
              <h3>Vamos olhar os detalhes juntos?</h3>
              <p>Leve sua dúvida para a equipe e decida no seu ritmo.</p>
              <div className="pz-actions">
                <button className="pz-sun" onClick={() => open('contact')}>
                  Solicitar atendimento <ArrowRight size={17} />
                </button>
                {scanner && (
                  <button onClick={() => open('scanner')}>
                    Abrir Scanner <ArrowUpRight size={18} />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
