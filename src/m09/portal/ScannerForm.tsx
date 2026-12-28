import { REFERENCE_CONTEXT, type Parameters } from './parameters'
import { useState, useRef } from 'react'
import {
  ArrowRight,
  ChevronDown,
  Plus,
  X,
  Minus,
  Columns2,
  Ruler,
  TriangleAlert,
  CornerDownRight,
} from 'lucide-react'
import {
  basePlan,
  formatCurrency as brl,
  getAdaptiveQuestion,
  momentOptions,
  simulate,
  supportOptions,
  type Plan,
  type Simulation,
  type PurchaseMoment,
  type MainNeed,
  type SupportPreference,
} from './engine'
import './scanner.css'
import { parseMoney } from './currency'

const pct = (n: number) =>
  n.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + '%'
const amount = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

function Drawing() {
  return (
    <svg
      className="sc-drawing"
      aria-hidden
      viewBox="0 0 140 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M24 139V37l50-20 37 18v105 M74 17v123M16 40l58-24 46 22M9 138h126M16 26l58-23 46 22M74 0v12M16 20v12m104-13v13" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M26 ${48 + i * 14}l46 -17 36 16v5L72 ${36 + i * 14}l-46 17z`} />
      ))}
      <path d="M39 31v109m17-117v116M91 25v115M14 44v90m-5-6 10-5m-10-68 10-5" />
    </svg>
  )
}
function Breakdown({ s }: { s: Simulation }) {
  const { result: r, assumptions: a, decision: d } = s
  const risk = !['within_reference', 'no_financing_needed'].includes(r.feasibility)
  const points = [...new Set([...r.severityReasons, ...r.attentionPoints])]
  return (
    <>
      <div className="sc-blue" data-risk={risk}>
        <Drawing />
        <div className="sc-tag">Primeira parcela estimada</div>
        <strong className="sc-number" aria-live="polite">
          {brl(r.estimatedFirstPayment)}
        </strong>
        <span>{pct(r.incomeCommitment)} da renda familiar</span>
        <div className="sc-gauge" aria-hidden="true">
          <i style={{ width: Math.min(100, r.incomeCommitment) + '%' }} />
          <b style={{ left: a.incomeCommitmentPercent + '%' }} />
        </div>
        <div className="sc-gauge-labels">
          <span>0%</span>
          <span>Referência · {a.incomeCommitmentPercent}%</span>
          <span>100%</span>
        </div>
      </div>
      <div className="sc-status" data-risk={risk}>
        {risk ? <TriangleAlert size={17} /> : <Ruler size={17} />}
        <b>{r.feasibilityLabel}</b>
      </div>
      <div className="sc-money">
        <div className="sc-tag">Composição da compra</div>
        <div className="sc-split" aria-hidden>
          <i style={{ width: Math.max(0, Math.min(100, r.downPaymentPercent)) + '%' }} />
          <span />
        </div>
        <dl>
          <div>
            <dt>
              <i />
              Entrada com reforços
            </dt>
            <dd>{brl(r.downPayment)}</dd>
          </div>
          <div>
            <dt>
              <i />
              Saldo a financiar
            </dt>
            <dd>{brl(r.financedValue)}</dd>
          </div>
          <div>
            <dt>Custos à parte · {amount(a.initialCostPercent)}%</dt>
            <dd>{brl(r.initialCosts)}</dd>
          </div>
          <div>
            <dt>Entrada + custos</dt>
            <dd>{brl(s.requiredCash)}</dd>
          </div>
        </dl>
        {s.funding && (
          <details className="sc-budget" open={s.funding.future > 0}>
            <summary>Quando separar os recursos</summary>
            <dl>
              <div>
                <dt>Ato</dt>
                <dd>{brl(s.funding.atSigning)}</dd>
              </div>
              <div>
                <dt>Reserva inicial com custos</dt>
                <dd>{brl(s.funding.reserveNow)}</dd>
              </div>
              <div>
                <dt>Reforços futuros</dt>
                <dd>{brl(s.funding.future)}</dd>
              </div>
              <div>
                <dt>Ato e reforços até o dia 30</dt>
                <dd>{brl(s.funding.firstMonth)}</dd>
              </div>
              <div>
                <dt>Preço com custos estimados</dt>
                <dd>{brl(s.funding.purchase)}</dd>
              </div>
              <div>
                <dt>Total nominal com juros</dt>
                <dd>{brl(s.funding.withInterest)}</dd>
              </div>
            </dl>
            <p>
              Reservamos as despesas na partida para planejamento. Confirme datas e valores com o
              banco e o cartório. Os reforços já compõem a entrada. Não some os subtotais.
            </p>
          </details>
        )}
        <div className="sc-explain">
          <strong>
            {r.financedValue === 0
              ? 'Compra sem financiamento'
              : s.extraCash > 0
                ? 'Como reduzir a primeira parcela?'
                : 'O que conferir agora?'}
          </strong>
          <p>
            {r.financedValue === 0
              ? 'Confira se a reserva cobre também os custos da compra.'
              : s.extraCash > 0
                ? 'Pela referência de renda, experimente acrescentar ' +
                  brl(s.extraCash) +
                  ' à entrada ou testar um imóvel de menor valor. Isso não é uma exigência do banco.'
                : 'Compare a primeira parcela com o que sobra da renda após suas despesas. Inclua condomínio, IPTU e manutenção no orçamento.'}
          </p>
        </div>
        <details>
          <summary>Parcelas, juros e pontos de atenção</summary>
          <dl>
            <div>
              <dt>Última parcela</dt>
              <dd>{brl(s.lastPayment)}</dd>
            </div>
            <div>
              <dt>Juros no prazo inteiro</dt>
              <dd>{brl(s.estimatedInterest)}</dd>
            </div>
            <div>
              <dt>Entrada adicional para a referência de renda</dt>
              <dd>{brl(s.extraCash)}</dd>
            </div>
          </dl>
          <ul>
            {points.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
        {s.cashFlow.length > 1 && (
          <details open>
            <summary>Desembolso acumulado sem custos</summary>
            <ol className="sc-route">
              {s.cashFlow.map((x, i) => (
                <li key={i}>
                  <b>
                    {x.day ? 'Dia ' + x.day : 'Ato'} · {brl(x.value)}
                  </b>
                  <span>Acumulado {brl(x.paid)}</span>
                </li>
              ))}
            </ol>
          </details>
        )}
        {d && (
          <div className="sc-guide">
            <b>Próximos passos</b>
            <p>{d.mainBottleneck}</p>
            <ol>
              {d.nextSteps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <small className="sc-notice">
        Estimativa experimental · SAC em {a.termMonths} meses a {amount(a.annualRatePercent)}% a.a.
        nominais. Entrada de referência de {a.downPaymentPercent}%. Sem seguros, tarifas, correção
        ou análise de crédito. A reserva para custos não calcula ITBI nem CET. Confirme com um
        especialista. Não garante aprovação ou segurança jurídica.{' '}
        <span>
          {a.version} · {a.referenceDate.split('-').reverse().join('/')}
        </span>
      </small>
    </>
  )
}

const currencyDigits = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format
function Reais({ value, change }: { value: number; change: (v: number) => void }) {
  const [edit, setEdit] = useState('')
  const [focus, setFocus] = useState(false)
  const valid = Number.isFinite(value)
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-invalid={!valid}
      value={focus || !valid ? edit : currencyDigits(value)}
      onFocus={(e) => {
        e.currentTarget.select()
      }}
      onChange={(e) => {
        setFocus(true)
        setEdit(e.target.value)
        change(parseMoney(e.target.value))
      }}
      onBlur={() => setFocus(false)}
    />
  )
}

function Compare({ before, after }: { before: Simulation; after?: Simulation }) {
  return (
    <div className="sc-compare">
      <div className="sc-tag">Comparação</div>
      <p>Altere os valores para ver a diferença.</p>
      {after && (
        <table>
          <thead>
            <tr>
              <th>Em reais</th>
              <th>Fixado</th>
              <th>Atual</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ['Preço', before.input.propertyValue, after.input.propertyValue],
                ['Entrada', before.result.downPayment, after.result.downPayment],
                ['Renda', before.input.monthlyIncome, after.input.monthlyIncome],
                ['Recursos¹', before.requiredCash, after.requiredCash],
                [
                  '1ª parcela',
                  before.result.estimatedFirstPayment,
                  after.result.estimatedFirstPayment,
                ],
                ['Juros', before.estimatedInterest, after.estimatedInterest],
              ] as const
            ).map(([title, x, y]) => (
              <tr key={title}>
                <th scope="row">{title}</th>
                <td>{currencyDigits(x)}</td>
                <td data-changed={currencyDigits(x) !== currencyDigits(y)}>{currencyDigits(y)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <small>¹ Entrada com reforços e custos estimados.</small>
      {after && (
        <p aria-live="polite">
          {currencyDigits(after.result.estimatedFirstPayment) ===
          currencyDigits(before.result.estimatedFirstPayment)
            ? 'A primeira parcela permanece igual.'
            : 'A primeira parcela ' +
              (after.result.estimatedFirstPayment > before.result.estimatedFirstPayment
                ? 'sobe '
                : 'cai ') +
              brl(
                Math.abs(after.result.estimatedFirstPayment - before.result.estimatedFirstPayment),
              ) +
              '.'}{' '}
          A renda comprometida passa de {pct(before.result.incomeCommitment)} para{' '}
          {pct(after.result.incomeCommitment)}.
        </p>
      )}
    </div>
  )
}
export function History({ s }: { s: Simulation }) {
  return (
    <div className="pz-scan sc-history">
      <p>
        Imóvel {brl(s.input.propertyValue)} · Renda {brl(s.input.monthlyIncome)}
      </p>
      <Breakdown s={s} />
    </div>
  )
}

function Answer<T extends string>({
  question,
  choices,
  empty,
  value,
  change,
}: {
  question: string
  choices: ReadonlyArray<{ id: T; label: string }>
  empty: string
  value: T | ''
  change: (choice: T | '') => void
}) {
  return (
    <label className="sc-question">
      {question}
      <span className="sc-answer">
        <span aria-hidden>{choices.find((o) => o.id === value)?.label ?? empty}</span>
        <ChevronDown size={16} aria-hidden />
        <select value={value} onChange={(e) => change(e.target.value as T | '')}>
          <option value="">{empty}</option>
          {choices.map((o) => (
            <option value={o.id} key={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </span>
    </label>
  )
}
export function ScannerForm({
  initial,
  onSave,
  label,
  listedPrice,
  parameters,
  readOnly = false,
}: {
  parameters?: Parameters
  readOnly?: boolean
  listedPrice?: number
  initial?: Plan
  onSave: (plan: Plan) => Promise<void> | void
  label: string
}) {
  const [plan, setPlan] = useState<Plan>(initial ?? basePlan)
  const [other, setOther] = useState<Simulation>()
  const [moment, setMoment] = useState<PurchaseMoment | ''>(initial?.answers?.moment ?? '')
  const reading = useRef<HTMLElement>(null)
  const [busy, setBusy] = useState(false)
  function setPart(p: Partial<Plan>) {
    setPlan((old) => ({ ...old, ...p }))
  }
  const payments = plan.payments || []
  const terms = parameters ?? REFERENCE_CONTEXT
  let s: Simulation | undefined,
    error = ''
  try {
    s = simulate(plan, parameters)
  } catch (e) {
    error = (e as Error).message
  }
  return (
    <div className="pz-scan pz-two">
      <section className="sc-input">
        <div className="sc-tag">01 / Informações de compra</div>
        <details className="sc-method">
          <summary>
            Exemplo educativo · SAC em {terms.termMonths} meses · {amount(terms.annualRatePercent)}%
            a.a. nominais
          </summary>
          <p>
            A primeira parcela estimada soma a amortização mensal do valor financiado e os juros do
            primeiro mês. Usamos a taxa anual nominal dividida por 12.
          </p>
          <p>
            Para comparar cenários, usamos referências de {amount(terms.downPaymentPercent)}% de
            entrada, {amount(terms.initialCostPercent)}% do preço para despesas e{' '}
            {amount(terms.incomeCommitmentPercent)}% da renda para a parcela. São hipóteses de
            planejamento, sem oferta de crédito.
          </p>
          <p>
            Seguros, tarifas e correção ficam de fora. Confira o custo efetivo total com a
            instituição financeira.
          </p>
          <a
            href="https://www.caixa.gov.br/Downloads/habitacao-documentos-gerais/passos_indexadores_amortizacao.pdf#page=3"
            target="_blank"
            rel="noreferrer"
          >
            Como funciona o SAC (CAIXA, PDF)
          </a>
        </details>
        {(
          [
            ['propertyValue', 'Preço do imóvel'],
            ['downPayment', 'Entrada no ato'],
            ['monthlyIncome', 'Renda mensal familiar'],
          ] as const
        ).map(([field, name]) => {
          const shortName = name.split(' ')[0].toLowerCase()
          const increment =
            field === 'monthlyIncome' ? 500 : field === 'propertyValue' ? 10000 : 5000
          const value = Number.isFinite(plan[field]) ? plan[field] : 0
          const limit =
            field === 'downPayment' && Number.isFinite(plan.propertyValue)
              ? plan.propertyValue
              : 100000000
          const min = field === 'downPayment' ? 0 : 1
          return (
            <div key={field} className="sc-line">
              <label>
                <span>{name}</span>
                <span className="sc-cash">
                  <span>R$</span>
                  <Reais value={plan[field]} change={(v) => setPart({ [field]: v })} />
                </span>
              </label>
              <button
                type="button"
                aria-label={'Diminuir ' + shortName + ' em ' + brl(increment)}
                disabled={value <= min}
                onClick={() =>
                  setPart({ [field]: Math.max(min, Number((value - increment).toFixed(2))) })
                }
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                aria-label={'Aumentar ' + shortName + ' em ' + brl(increment)}
                disabled={value >= limit}
                onClick={() =>
                  setPart({ [field]: Math.min(limit, Number((value + increment).toFixed(2))) })
                }
              >
                <Plus size={16} />
              </button>
            </div>
          )
        })}
        {listedPrice != null && listedPrice !== plan.propertyValue && (
          <p className="sc-explain">
            Preço alterado apenas na hipótese. A oferta vinculada continua em {brl(listedPrice)}.
          </p>
        )}
        <button
          type="button"
          className="sc-jump"
          disabled={!s}
          onClick={() => {
            reading.current?.focus({ preventScroll: true })
            reading.current?.scrollIntoView({ block: 'start' })
          }}
        >
          Ver resultado <ChevronDown size={16} />
        </button>
        <details open={payments.length > 0 || undefined}>
          <summary>Reforços antes de financiar ({payments.length})</summary>
          <p>
            Inclua apenas pagamentos que completam a entrada. O financiamento começa depois deles.
          </p>
          {payments.map((p, i) => (
            <div className="pz-parts" key={i + ':' + payments.length}>
              {(['day', 'value'] as const).map((f) => (
                <label key={f}>
                  {f === 'day' ? 'Dia após o ato' : 'Valor (R$)'}
                  {f === 'value' ? (
                    <Reais
                      value={p.value}
                      change={(value) =>
                        setPart({
                          payments: payments.map((t, j) => (i === j ? { ...t, value } : t)),
                        })
                      }
                    />
                  ) : (
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={Number.isFinite(p.day) ? p.day : ''}
                      onChange={(e) => {
                        const day = e.target.valueAsNumber
                        setPart({ payments: payments.map((t, j) => (i === j ? { ...t, day } : t)) })
                      }}
                    />
                  )}
                </label>
              ))}
              <button
                type="button"
                aria-label="Remover reforço"
                onClick={() => setPart({ payments: payments.filter((_, j) => j !== i) })}
              >
                <X size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={payments.length >= 24}
            onClick={() => setPart({ payments: [...payments, { day: 30, value: 1000 }] })}
          >
            <Plus size={16} />
            Adicionar reforço
          </button>
        </details>
        <Answer<PurchaseMoment>
          question="Em que momento você está?"
          value={moment}
          choices={momentOptions}
          empty="Somente simular"
          change={(value) => {
            setMoment(value)
            setPart({ answers: undefined })
          }}
        />
        {moment && (
          <Answer<MainNeed>
            question={getAdaptiveQuestion(moment).question}
            value={plan.answers?.mainNeed || ''}
            choices={getAdaptiveQuestion(moment).options}
            empty="Escolha para ver sugestões"
            change={(mainNeed) => setPart({ answers: mainNeed ? { moment, mainNeed } : undefined })}
          />
        )}
        {plan.answers && (
          <Answer<SupportPreference>
            question="Apoio desejado"
            value={plan.answers.supportPreference || ''}
            choices={supportOptions}
            empty="Não definido"
            change={(supportPreference) =>
              setPart({
                answers: { ...plan.answers!, supportPreference: supportPreference || undefined },
              })
            }
          />
        )}
        <button
          type="button"
          className="sc-pin"
          disabled={!s && !other}
          onClick={() => setOther(other ? undefined : s)}
        >
          <Columns2 size={17} />
          {other ? 'Encerrar comparação' : 'Fixar cenário para comparar'}
        </button>
        {other && <Compare before={other} after={s} />}
        {!s && (
          <p className="sc-error" role="alert">
            {error}
          </p>
        )}
      </section>
      <section className="pz-reading" aria-label="Leitura do cenário" tabIndex={-1} ref={reading}>
        <div className="sc-tag">02 / Leitura do cenário</div>
        {s ? (
          <Breakdown s={s} />
        ) : (
          <p className="sc-empty">
            <CornerDownRight size={19} /> Corrija os valores para continuar.
          </p>
        )}
        {!readOnly && (
          <button
            className="sc-primary"
            type="button"
            disabled={!s || busy}
            onClick={async () => {
              setBusy(true)
              try {
                await onSave(plan)
              } catch {
                /* act informa a falha */
              } finally {
                setBusy(false)
              }
            }}
          >
            {busy ? 'Aguarde…' : label}
            <ArrowRight size={17} />
          </button>
        )}
      </section>
    </div>
  )
}
