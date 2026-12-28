// Grupos brasileiros de três dígitos. Um único ponto com uma ou duas casas também
// pode vir do teclado decimal do aparelho. Rejeite agrupamento misto ou incompleto.
export function parseMoney(raw: string) {
  const v = raw.trim().replace(/^R\$\s*/i, '')
  if (/^\d+\.\d{1,2}$/.test(v)) return Number(v)
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(v)) return NaN
  return Number(v.replaceAll('.', '').replace(',', '.'))
}
