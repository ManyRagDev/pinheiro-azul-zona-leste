// Adaptado de inteligencia-imobiliaria 2990508, src/lib/inteligenciaScenario.ts.
// Premissas educacionais. Sem transmissão externa ou decisão de crédito.
export type PurchaseMoment =
  'entendendo' | 'organizando' | 'proximos_meses' | 'procurando' | 'negociando'

export type MainNeed =
  | 'financiamento'
  | 'custos'
  | 'documentos'
  | 'processo'
  | 'capacidade'
  | 'formar_entrada'
  | 'mcmv'
  | 'comecar'
  | 'seguir_sozinho'
  | 'montar_plano'
  | 'busca_visitas'
  | 'pesquisando'
  | 'agendando_visitas'
  | 'visitou_opcoes'
  | 'custos_documentos'
  | 'proposta_clausulas'
  | 'credito_final'
  | 'orientacao_geral'

export type SupportPreference = 'autonomia' | 'orientacao' | 'acompanhamento'
export type ScenarioLevel = 'exploratorio' | 'preparacao' | 'busca'
export type ScenarioFeasibility =
  | 'invalid'
  | 'no_financing_needed'
  | 'severely_incompatible'
  | 'needs_major_adjustment'
  | 'needs_confirmation'
  | 'within_reference'
export type RecommendationClass =
  | 'exploracao'
  | 'formacao_entrada'
  | 'ajuste_orcamento'
  | 'preparacao_assistida'
  | 'pronto_para_confirmar'
  | 'busca_autonoma'
  | 'busca_orientada'
  | 'acompanhamento'
  | 'negociacao'

export interface ScenarioInput {
  propertyValue: number
  downPayment: number
  monthlyIncome: number
}

export interface DiagnosticAnswers {
  moment: PurchaseMoment
  mainNeed: MainNeed
  supportPreference?: SupportPreference
}

export interface ScenarioResult extends ScenarioInput {
  consideredDownPayment: number
  downPaymentPercent: number
  financedValue: number
  initialCosts: number
  estimatedFirstPayment: number
  incomeCommitment: number
  downPaymentGap: number
  referencePaymentLimit: number
  estimatedSupportedFinancing: number
  indicativeRequiredDownPayment: number
  feasibility: ScenarioFeasibility
  feasibilityLabel: string
  severityReasons: string[]
  level: ScenarioLevel
  levelLabel: string
  levelSummary: string
  attentionPoints: string[]
  clearPoints: string[]
}

export interface ServiceOption {
  id: 'gratuito' | 'guia' | 'consultoria' | 'assessoria'
  label: string
  description: string
  cta: string
  emphasis: 'recommended' | 'accessible' | 'personalized' | 'complete'
}

export interface RecommendationDecision {
  recommendationClass: RecommendationClass
  primaryStrength: string
  mainBottleneck: string
  recommended: ServiceOption
  accessibleAlternative: ServiceOption
  personalizedOption: ServiceOption
  completeOption: ServiceOption
  nextSteps: [string, string, string]
}

export interface QuestionOption<T extends string> {
  id: T
  label: string
  description?: string
}

import { acquisitionCosts, cents, REFERENCE_CONTEXT, type Parameters } from './parameters'
export { REFERENCE_CONTEXT }
export const momentOptions: Array<QuestionOption<PurchaseMoment>> = [
  { id: 'entendendo', label: 'Só quero entender como funciona' },
  { id: 'organizando', label: 'Quero me organizar antes de procurar' },
  { id: 'proximos_meses', label: 'Quero comprar nos próximos meses' },
  { id: 'procurando', label: 'Já estou procurando imóveis' },
  { id: 'negociando', label: 'Já encontrei um imóvel' },
]

export const momentLabels: Record<PurchaseMoment, string> = Object.fromEntries(
  momentOptions.map((option) => [option.id, option.label]),
) as Record<PurchaseMoment, string>

const needsByMoment: Record<
  PurchaseMoment,
  { question: string; lead: string; options: Array<QuestionOption<MainNeed>> }
> = {
  entendendo: {
    question: 'O que você mais quer entender primeiro?',
    lead: 'Escolha o assunto que hoje parece mais confuso.',
    options: [
      { id: 'financiamento', label: 'Financiamento ou Minha Casa Minha Vida' },
      { id: 'custos', label: 'Entrada e outros custos' },
      { id: 'documentos', label: 'Documentação necessária' },
      { id: 'processo', label: 'O processo inteiro, do começo ao fim' },
    ],
  },
  organizando: {
    question: 'O que mais impede você de avançar hoje?',
    lead: 'Isso ajuda a separar informação geral de orientação aplicada ao seu caso.',
    options: [
      { id: 'capacidade', label: 'Não sei quanto posso pagar' },
      { id: 'formar_entrada', label: 'Ainda preciso formar a entrada' },
      { id: 'mcmv', label: 'Tenho dúvidas sobre o MCMV' },
      { id: 'documentos', label: 'Não sei quais documentos organizar' },
      { id: 'comecar', label: 'Não sei por onde começar' },
    ],
  },
  proximos_meses: {
    question: 'Como você gostaria de conduzir a compra?',
    lead: 'Não existe um formato certo: existe o nível de apoio que combina com você.',
    options: [
      { id: 'seguir_sozinho', label: 'Quero conduzir por conta própria' },
      { id: 'montar_plano', label: 'Quero montar um plano com orientação' },
      { id: 'busca_visitas', label: 'Quero ajuda na busca e nas visitas' },
    ],
  },
  procurando: {
    question: 'Em que ponto da busca você está?',
    lead: 'Uma busca no início pede um apoio diferente de uma busca que já chegou às visitas.',
    options: [
      { id: 'pesquisando', label: 'Ainda estou pesquisando e comparando anúncios' },
      { id: 'agendando_visitas', label: 'Já estou agendando visitas' },
      { id: 'visitou_opcoes', label: 'Já visitei algumas opções' },
    ],
  },
  negociando: {
    question: 'Qual cuidado mais preocupa você agora?',
    lead: 'A orientação aqui é sobre organização da reta final, não uma avaliação independente do imóvel.',
    options: [
      { id: 'custos_documentos', label: 'Custos e documentos da compra' },
      { id: 'proposta_clausulas', label: 'Proposta, prazos e cláusulas' },
      { id: 'credito_final', label: 'Financiamento e condições finais' },
      { id: 'orientacao_geral', label: 'Quero organizar todas as perguntas antes de assinar' },
    ],
  },
}

export const supportOptions: Array<QuestionOption<SupportPreference>> = [
  {
    id: 'autonomia',
    label: 'Quero seguir sozinho',
    description: 'Prefiro receber um roteiro e organizar no meu ritmo.',
  },
  {
    id: 'orientacao',
    label: 'Quero orientação para o meu caso',
    description: 'Quero cruzar os dados com alguém antes de decidir.',
  },
  {
    id: 'acompanhamento',
    label: 'Quero acompanhamento mais próximo',
    description: 'Prefiro apoio também na busca, visitas ou propostas.',
  },
]

export const needLabels = Object.values(needsByMoment)
  .flatMap((entry) => entry.options)
  .reduce<Record<string, string>>((labels, option) => {
    labels[option.id] = option.label
    return labels
  }, {}) as Record<MainNeed, string>

export const supportLabels: Record<SupportPreference, string> = Object.fromEntries(
  supportOptions.map((option) => [option.id, option.label]),
) as Record<SupportPreference, string>

export function getAdaptiveQuestion(moment: PurchaseMoment) {
  return needsByMoment[moment]
}

export function needsSupportQuestion(moment: PurchaseMoment, mainNeed: MainNeed) {
  if (moment === 'negociando') return false
  if (moment === 'proximos_meses') return mainNeed === 'seguir_sozinho'
  if (moment === 'procurando') return true
  if (moment === 'organizando') {
    return mainNeed === 'capacidade' || mainNeed === 'mcmv' || mainNeed === 'comecar'
  }
  return mainNeed === 'processo'
}

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(value)

export function calculateScenario(
  { propertyValue, downPayment, monthlyIncome }: ScenarioInput,
  context: Parameters = REFERENCE_CONTEXT,
): ScenarioResult {
  const consideredDownPayment = Math.min(Math.max(downPayment, 0), propertyValue)
  const downPaymentPercent = propertyValue > 0 ? (consideredDownPayment / propertyValue) * 100 : 0
  const financedValue = Math.max(cents(propertyValue) - cents(consideredDownPayment), 0) / 100
  const initialCosts = acquisitionCosts(propertyValue, context.initialCostPercent)
  const firstPaymentFactor = 1 / context.termMonths + context.annualRatePercent / 100 / 12
  const estimatedFirstPayment = financedValue * firstPaymentFactor
  const incomeCommitment = monthlyIncome > 0 ? (estimatedFirstPayment / monthlyIncome) * 100 : 0
  const referencePaymentLimit = Math.max(monthlyIncome, 0) * (context.incomeCommitmentPercent / 100)
  const estimatedSupportedFinancing =
    firstPaymentFactor > 0 ? referencePaymentLimit / firstPaymentFactor : 0
  const indicativeRequiredDownPayment = Math.max(propertyValue - estimatedSupportedFinancing, 0)
  const referenceDownPayment = propertyValue * (context.downPaymentPercent / 100)
  const downPaymentGap = Math.max(referenceDownPayment - consideredDownPayment, 0)

  let feasibility: ScenarioFeasibility = 'within_reference'
  if (
    !Number.isFinite(propertyValue) ||
    !Number.isFinite(downPayment) ||
    !Number.isFinite(monthlyIncome) ||
    propertyValue <= 0 ||
    downPayment < 0 ||
    monthlyIncome <= 0
  ) {
    feasibility = 'invalid'
  } else if (financedValue === 0) {
    feasibility = 'no_financing_needed'
  } else if (incomeCommitment > 100 || estimatedSupportedFinancing < financedValue * 0.25) {
    feasibility = 'severely_incompatible'
  } else if (incomeCommitment > 40 || estimatedSupportedFinancing < financedValue * 0.75) {
    feasibility = 'needs_major_adjustment'
  } else if (
    incomeCommitment > context.incomeCommitmentPercent ||
    downPaymentPercent < context.downPaymentPercent
  ) {
    feasibility = 'needs_confirmation'
  }

  const feasibilityLabels: Record<ScenarioFeasibility, string> = {
    invalid: 'Dados insuficientes para avaliação',
    no_financing_needed: 'Cenário sem financiamento estimado',
    severely_incompatible: 'Cenário incompatível com a referência atual',
    needs_major_adjustment: 'Cenário que exige grande ajuste',
    needs_confirmation: 'Cenário que precisa de confirmação',
    within_reference: 'Cenário dentro das referências educativas',
  }

  const severityReasons: string[] = []
  if (financedValue > 0 && estimatedFirstPayment > monthlyIncome) {
    severityReasons.push('A primeira parcela estimada supera a renda mensal informada.')
  }
  if (financedValue > 0 && estimatedSupportedFinancing < financedValue) {
    severityReasons.push(
      'O financiamento informado supera a capacidade estimada pela referência educativa.',
    )
  }
  if (consideredDownPayment === 0 && financedValue > 0) {
    severityReasons.push('Não foi informada entrada para reduzir o valor financiado.')
  } else if (downPaymentGap > 0) {
    severityReasons.push('A entrada está abaixo da referência educativa usada pelo diagnóstico.')
  }

  let level: ScenarioLevel = 'busca'
  if (
    feasibility === 'severely_incompatible' ||
    feasibility === 'needs_major_adjustment' ||
    downPaymentPercent < 10
  ) {
    level = 'exploratorio'
  } else if (
    downPaymentPercent < context.downPaymentPercent ||
    incomeCommitment > context.incomeCommitmentPercent
  ) {
    level = 'preparacao'
  }

  const levelContent: Record<ScenarioLevel, { label: string; summary: string }> = {
    exploratorio: {
      label: 'Cenário para organizar',
      summary:
        'Os números já mostram por onde começar: ajustar a relação entre entrada, valor do imóvel e parcela antes de avançar para uma busca mais intensa.',
    },
    preparacao: {
      label: 'Cenário em preparação',
      summary:
        'Existe uma base concreta, mas alguns pontos ainda merecem organização e confirmação antes de transformar a intenção em propostas.',
    },
    busca: {
      label: 'Cenário para confirmar',
      summary:
        'A composição inicial está mais próxima das referências educativas usadas aqui. O próximo passo é confirmar crédito, custos e critérios de busca.',
    },
  }

  const clearPoints = [
    `A entrada informada representa ${downPaymentPercent.toFixed(0)}% do valor do imóvel.`,
    `O valor restante a financiar seria de aproximadamente ${formatCurrency(financedValue)}.`,
    `A primeira parcela estimada ficaria perto de ${formatCurrency(estimatedFirstPayment)}.`,
  ]

  const attentionPoints: string[] = []
  if (downPaymentGap > 0) {
    attentionPoints.push(
      `Faltam cerca de ${formatCurrency(downPaymentGap)} para alcançar a referência inicial de ${context.downPaymentPercent}% de entrada.`,
    )
  }
  if (incomeCommitment > context.incomeCommitmentPercent) {
    attentionPoints.push(
      `A primeira parcela estimada compromete ${incomeCommitment.toFixed(0)}% da renda, acima da referência educativa de ${context.incomeCommitmentPercent}%.`,
    )
  }
  attentionPoints.push(
    `Reserve aproximadamente ${formatCurrency(initialCosts)} para ITBI, registro e escritura; o valor real pode variar.`,
  )

  return {
    propertyValue,
    downPayment,
    monthlyIncome,
    consideredDownPayment,
    downPaymentPercent,
    financedValue,
    initialCosts,
    estimatedFirstPayment,
    incomeCommitment,
    downPaymentGap,
    referencePaymentLimit,
    estimatedSupportedFinancing,
    indicativeRequiredDownPayment,
    feasibility,
    feasibilityLabel: feasibilityLabels[feasibility],
    severityReasons,
    level,
    levelLabel: levelContent[level].label,
    levelSummary: levelContent[level].summary,
    attentionPoints,
    clearPoints,
  }
}

const serviceCatalog = {
  gratuito: {
    id: 'gratuito',
    label: 'Mapa e conteúdo gratuito',
    description: 'Use a leitura inicial e um roteiro objetivo para avançar no seu ritmo.',
    cta: 'Usar meu mapa gratuito',
  },
  guia: {
    id: 'guia',
    label: 'Guia Prático',
    description: 'Checklists e organização para quem prefere conduzir a preparação com autonomia.',
    cta: 'Conhecer o Guia Prático',
  },
  consultoria: {
    id: 'consultoria',
    label: 'Consultoria Online',
    description:
      'Uma conversa aplicada ao seu caso para cruzar números, dúvidas e próximos passos.',
    cta: 'Conversar sobre a consultoria',
  },
  assessoria: {
    id: 'assessoria',
    label: 'Assessoria Completa',
    description: 'Acompanhamento desde a preparação até busca, visitas, propostas e decisão.',
    cta: 'Conhecer a assessoria completa',
  },
} as const

function option(
  id: keyof typeof serviceCatalog,
  emphasis: ServiceOption['emphasis'],
): ServiceOption {
  return { ...serviceCatalog[id], emphasis }
}

const decisionContent: Record<
  RecommendationClass,
  {
    strength: (result: ScenarioResult, context: Parameters) => string
    bottleneck: (result: ScenarioResult, answers: DiagnosticAnswers) => string
    recommended: keyof typeof serviceCatalog
    accessible: keyof typeof serviceCatalog
    steps: (result: ScenarioResult, answers: DiagnosticAnswers) => [string, string, string]
  }
> = {
  exploracao: {
    strength: () => 'Você começou pelo ponto certo: entender antes de assumir compromissos.',
    bottleneck: (_result, answers) =>
      `Sua principal necessidade agora é ${needLabels[answers.mainNeed].toLowerCase()}.`,
    recommended: 'gratuito',
    accessible: 'gratuito',
    steps: () => [
      'Ler o conteúdo indicado para a sua principal dúvida.',
      'Separar entrada, custos iniciais e reserva de segurança.',
      'Refazer o mapa quando sua faixa de imóvel estiver mais definida.',
    ],
  },
  formacao_entrada: {
    strength: (result, context) =>
      result.incomeCommitment <= context.incomeCommitmentPercent
        ? 'A renda informada comporta a primeira parcela estimada dentro da referência utilizada.'
        : 'Você já transformou a intenção em números concretos para poder ajustar o plano.',
    bottleneck: (result) =>
      result.downPaymentGap > 0
        ? `A entrada está ${formatCurrency(result.downPaymentGap)} abaixo da referência educativa utilizada.`
        : 'A entrada alcança a referência educativa, mas você indicou que ainda precisa entender como formá-la ou preservá-la junto da reserva de custos.',
    recommended: 'gratuito',
    accessible: 'gratuito',
    steps: (result) =>
      result.downPaymentGap > 0
        ? [
            'Consultar o saldo de FGTS que poderia compor a entrada.',
            `Criar uma meta para os ${formatCurrency(result.downPaymentGap)} que faltam na referência inicial.`,
            `Separar a entrada da reserva estimada de ${formatCurrency(result.initialCosts)} para custos iniciais.`,
          ]
        : [
            'Confirmar quanto da entrada realmente estará disponível na data da compra.',
            'Consultar o saldo de FGTS que poderia preservar parte dos recursos próprios.',
            `Manter separada a reserva estimada de ${formatCurrency(result.initialCosts)} para custos iniciais.`,
          ],
  },
  ajuste_orcamento: {
    strength: () =>
      'Os dados informados já permitem identificar o ajuste mais importante antes da busca.',
    bottleneck: (result) =>
      `A primeira parcela estimada representa cerca de ${result.incomeCommitment.toFixed(0)}% da renda informada.`,
    recommended: 'gratuito',
    accessible: 'gratuito',
    steps: (result) => [
      'Testar uma faixa de imóvel menor no próprio mapa.',
      'Simular quanto uma entrada maior reduziria o valor financiado.',
      `Preservar uma reserva separada de aproximadamente ${formatCurrency(result.initialCosts)} para custos iniciais.`,
    ],
  },
  preparacao_assistida: {
    strength: () =>
      'Você já sabe qual dúvida precisa resolver para transformar os números em plano.',
    bottleneck: (_result, answers) =>
      `O próximo ganho de clareza está em aplicar ${needLabels[answers.mainNeed].toLowerCase()} ao seu caso.`,
    recommended: 'consultoria',
    accessible: 'guia',
    steps: () => [
      'Listar compromissos mensais que não aparecem nesta estimativa.',
      'Separar dúvidas sobre entrada, crédito e custos.',
      'Definir uma faixa de imóvel para validar em simulação oficial.',
    ],
  },
  pronto_para_confirmar: {
    strength: () =>
      'Entrada, primeira parcela estimada e renda formam uma base inicial mais próxima das referências usadas.',
    bottleneck: () =>
      'O cenário ainda precisa ser confirmado por simulação oficial e critérios de compra.',
    recommended: 'guia',
    accessible: 'gratuito',
    steps: () => [
      'Solicitar uma simulação oficial de financiamento.',
      'Definir critérios mínimos para imóvel, localização e deslocamento.',
      'Manter a reserva de custos iniciais separada da entrada.',
    ],
  },
  busca_autonoma: {
    strength: () => 'Você já está em movimento e prefere manter o controle direto da busca.',
    bottleneck: () =>
      'O risco agora é comparar anúncios sem um critério financeiro e documental comum.',
    recommended: 'guia',
    accessible: 'gratuito',
    steps: () => [
      'Definir um teto de custo total, não apenas de preço anunciado.',
      'Usar o mesmo checklist em todas as visitas.',
      'Registrar diferenças de proposta, condomínio e documentação.',
    ],
  },
  busca_orientada: {
    strength: () =>
      'Você já tem opções reais para comparar, o que torna a orientação mais objetiva.',
    bottleneck: (_result, answers) =>
      `Sua necessidade principal é ${needLabels[answers.mainNeed].toLowerCase()} com critérios mais claros.`,
    recommended: 'consultoria',
    accessible: 'guia',
    steps: () => [
      'Organizar as opções encontradas em uma comparação única.',
      'Separar preço anunciado de custo total da compra.',
      'Preparar perguntas para proposta, crédito e documentação.',
    ],
  },
  acompanhamento: {
    strength: () => 'Você já identificou que prefere dividir decisões e etapas da busca.',
    bottleneck: () =>
      'A necessidade não é apenas informação: é apoio durante busca, visitas ou propostas.',
    recommended: 'assessoria',
    accessible: 'consultoria',
    steps: () => [
      'Definir critérios de busca e limites de orçamento.',
      'Organizar um roteiro consistente para visitas.',
      'Comparar propostas antes de assumir compromissos.',
    ],
  },
  negociacao: {
    strength: () =>
      'Você já chegou a uma opção concreta e consegue concentrar a análise na reta final.',
    bottleneck: (_result, answers) =>
      `O ponto de atenção declarado foi ${needLabels[answers.mainNeed].toLowerCase()}.`,
    recommended: 'consultoria',
    accessible: 'gratuito',
    steps: () => [
      'Organizar todas as condições recebidas por escrito.',
      'Separar custos imediatos, prazos e documentos pendentes.',
      'Evitar assinatura ou pagamento antes de esclarecer as dúvidas principais.',
    ],
  },
}

export function classifyRecommendation(
  result: ScenarioResult,
  answers: DiagnosticAnswers,
  context: Parameters = REFERENCE_CONTEXT,
): RecommendationClass {
  const { moment, mainNeed, supportPreference } = answers

  if (
    result.feasibility === 'severely_incompatible' ||
    result.feasibility === 'needs_major_adjustment'
  ) {
    return 'ajuste_orcamento'
  }
  if (moment === 'negociando') return 'negociacao'
  if (mainNeed === 'formar_entrada' || result.downPaymentPercent < 10) return 'formacao_entrada'
  if (supportPreference === 'acompanhamento' || mainNeed === 'busca_visitas')
    return 'acompanhamento'

  if (moment === 'entendendo') {
    return mainNeed === 'processo' && supportPreference === 'orientacao'
      ? 'preparacao_assistida'
      : 'exploracao'
  }

  if (moment === 'organizando') {
    if (supportPreference === 'orientacao') return 'preparacao_assistida'
    if (mainNeed === 'capacidade' && result.incomeCommitment > context.incomeCommitmentPercent)
      return 'ajuste_orcamento'
    if (mainNeed === 'documentos') return 'exploracao'
    return supportPreference === 'autonomia' ? 'exploracao' : 'preparacao_assistida'
  }

  if (moment === 'proximos_meses') {
    if (mainNeed === 'montar_plano') return 'preparacao_assistida'
    return result.level === 'busca' ? 'pronto_para_confirmar' : 'formacao_entrada'
  }

  if (moment === 'procurando') {
    if (supportPreference === 'autonomia') return 'busca_autonoma'
    return 'busca_orientada'
  }

  return 'exploracao'
}

export function getRecommendationDecision(
  result: ScenarioResult,
  answers: DiagnosticAnswers,
  context: Parameters = REFERENCE_CONTEXT,
): RecommendationDecision {
  const recommendationClass = classifyRecommendation(result, answers, context)
  const content = decisionContent[recommendationClass]
  const recommended = option(content.recommended, 'recommended')
  const accessibleId =
    content.accessible === content.recommended
      ? content.recommended === 'gratuito'
        ? 'guia'
        : 'gratuito'
      : content.accessible

  return {
    recommendationClass,
    primaryStrength: content.strength(result, context),
    mainBottleneck: content.bottleneck(result, answers),
    recommended,
    accessibleAlternative: option(accessibleId, 'accessible'),
    personalizedOption: option('consultoria', 'personalized'),
    completeOption: option('assessoria', 'complete'),
    nextSteps: content.steps(result, answers),
  }
}

export type Instalment = { day: number; value: number }
export type Plan = ScenarioInput & { payments?: Instalment[]; answers?: DiagnosticAnswers }
export const basePlan: Plan = {
  propertyValue: 350000,
  downPayment: 70000,
  monthlyIncome: 9000,
  payments: [],
}
function currencyValue(value: number, label: string, min = 0) {
  if (
    !Number.isFinite(value) ||
    value < min ||
    value > 100_000_000 ||
    Math.abs(Math.round(value * 100) - value * 100) > 0.000001
  )
    throw Error('Confira ' + label + '. Use até duas casas decimais.')
  return value
}
const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
// Razão inteira para SAC sem arredondar juros em cada mês.
function ratio(value: number, factor: number, denominator: number) {
  const numerator = BigInt(cents(value)) * BigInt(factor)
  return Number((2n * numerator + BigInt(denominator)) / (2n * BigInt(denominator))) / 100
}
export function simulate(raw: Plan, assumptions: Parameters = REFERENCE_CONTEXT) {
  if (!raw || typeof raw !== 'object') throw Error('Informe os valores da simulação.')
  const { propertyValue, downPayment, monthlyIncome } = raw
  currencyValue(propertyValue, 'o valor do imóvel', 1)
  currencyValue(downPayment, 'a entrada')
  currencyValue(monthlyIncome, 'a renda mensal', 1)
  if (downPayment > propertyValue) throw Error('A entrada supera o preço do imóvel.')
  const parts = raw.payments ?? []
  if (!Array.isArray(parts) || parts.length > 24) throw Error('Use até 24 desembolsos.')
  const payments = parts
    .map((p) => {
      if (!Number.isInteger(p?.day) || p.day < 1 || p.day > 3650)
        throw Error('Informe um prazo de 1 a 3650 dias.')
      return { day: p.day, value: currencyValue(p.value, 'o desembolso', 0.01) }
    })
    .sort((a, b) => a.day - b.day)
  // Os reforços integram a entrada, nunca são somados duas vezes ao preço.
  let paid = downPayment
  const cashFlow = [
    { day: 0, value: paid, paid },
    ...payments.map((p) => ({ ...p, paid: (paid = round(paid + p.value)) })),
  ]
  if (paid > propertyValue) throw Error('Ato e reforços superam o preço do imóvel.')
  const result = calculateScenario({ propertyValue, monthlyIncome, downPayment: paid }, assumptions)
  const { termMonths, annualRatePercent } = assumptions
  const rateBP = Math.round(annualRatePercent * 100)
  const estimatedInterest = ratio(result.financedValue, rateBP * (termMonths + 1), 240000)
  const costs = cents(result.initialCosts)
  const funding = {
    atSigning: downPayment,
    reserveNow: (cents(downPayment) + costs) / 100,
    future: (cents(paid) - cents(downPayment)) / 100,
    firstMonth:
      payments
        .filter((p) => p.day <= 30)
        .reduce((total, p) => total + cents(p.value), cents(downPayment)) / 100,
    purchase: (cents(propertyValue) + costs) / 100,
    withInterest: (cents(propertyValue) + costs + cents(estimatedInterest)) / 100,
  }
  let answers: DiagnosticAnswers | undefined
  if (raw.answers) {
    const { moment, mainNeed, supportPreference } = raw.answers
    if (
      !momentOptions.some((x) => x.id === moment) ||
      !getAdaptiveQuestion(moment).options.some((x) => x.id === mainNeed) ||
      (supportPreference !== undefined && !supportOptions.some((x) => x.id === supportPreference))
    )
      throw Error('Respostas do diagnóstico inválidas.')
    answers = { moment, mainNeed, supportPreference }
  }
  const input: Plan = { propertyValue, downPayment, monthlyIncome, payments, answers }
  return {
    input,
    assumptions: { ...assumptions },
    result,
    cashFlow,
    funding,
    requiredCash: (cents(paid) + costs) / 100,
    lastPayment: ratio(result.financedValue, 120000 + rateBP, 120000 * termMonths),
    estimatedInterest,
    extraCash: round(Math.max(0, result.indicativeRequiredDownPayment - paid)),
    decision: answers ? getRecommendationDecision(result, answers, assumptions) : undefined,
  }
}
export type Simulation = ReturnType<typeof simulate>
