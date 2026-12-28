// Valores de referência internos, revisados por mudança de versão e testes.
// Nunca aceitar parâmetros da requisição. Histórico registra cópia do conjunto usado.
export interface Parameters {
  version: string
  referenceDate: string
  calculationMethod: string
  termMonths: number
  annualRatePercent: number
  initialCostPercent: number
  downPaymentPercent: number
  incomeCommitmentPercent: number
}
const baseline: Parameters = {
  version: 'PAZ-SAC-1.0',
  referenceDate: '2026-06-09',
  calculationMethod: 'Primeira parcela estimada pelo sistema SAC em 360 meses',
  termMonths: 360,
  annualRatePercent: 10.5,
  initialCostPercent: 4.5,
  downPaymentPercent: 20,
  incomeCommitmentPercent: 30,
}
export function validateParameters(p: Parameters) {
  const rates = [
    p.annualRatePercent,
    p.initialCostPercent,
    p.downPaymentPercent,
    p.incomeCommitmentPercent,
  ]
  if (
    !p.version ||
    !/^\d{4}-\d\d-\d\d$/.test(p.referenceDate) ||
    !Number.isFinite(Date.parse(p.referenceDate)) ||
    new Date(p.referenceDate).toISOString().slice(0, 10) !== p.referenceDate ||
    !Number.isInteger(p.termMonths) ||
    p.termMonths < 1 ||
    p.termMonths > 600 ||
    rates.some(
      (n) =>
        !Number.isFinite(n) || n < 0 || n > 100 || Math.abs(n * 100 - Math.round(n * 100)) > 1e-7,
    ) ||
    !p.incomeCommitmentPercent
  )
    throw Error('Parâmetros financeiros inválidos.')
  return Object.freeze({ ...p })
}
export const versions = Object.freeze({
  'PAZ-SAC-1.0': validateParameters(baseline),
  'PAZ-SAC-1.1': validateParameters({
    ...baseline,
    version: 'PAZ-SAC-1.1',
    referenceDate: '2026-12-17',
    calculationMethod:
      'SAC nominal simplificado. Despesas e totais monetários em centavos, meia fração para cima.',
  }),
})
export const REFERENCE_CONTEXT = versions['PAZ-SAC-1.1']
export const cents = (value: number) => Math.round(value * 100)
export function acquisitionCosts(price: number, percent: number) {
  return Math.floor((cents(price) * Math.round(percent * 100) + 5000) / 10000) / 100
}
