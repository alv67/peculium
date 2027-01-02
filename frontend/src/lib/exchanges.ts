export interface ExchangeOption {
  code: string
  name: string
}

/**
 * Curated ISO 10383 MIC snapshot (reduced list) suggested by the exchange
 * input. The array defines the suggestion order (Italy · Europe · Americas ·
 * Asia-Pacific). Yahoo/legacy codes (MIL, GER, NMS, …) are not listed as
 * exchanges but appear as alias suggestions (see `EXCHANGE_ALIASES`): the
 * field stays free text, and the Assets list flags any code outside this
 * list as unofficial.
 */
export const EXCHANGES: ExchangeOption[] = [
  // Italy
  { code: 'XMIL', name: 'Borsa Italiana' },
  { code: 'MOTX', name: 'Borsa Italiana MOT (bonds)' },
  { code: 'ETLX', name: 'EuroTLX' },
  { code: 'SEDX', name: 'Borsa Italiana SeDeX (certificates)' },
  // Europe
  { code: 'XETR', name: 'Xetra' },
  { code: 'XLON', name: 'London Stock Exchange' },
  { code: 'XPAR', name: 'Euronext Paris' },
  { code: 'XAMS', name: 'Euronext Amsterdam' },
  { code: 'XBRU', name: 'Euronext Brussels' },
  { code: 'XMAD', name: 'Bolsa de Madrid' },
  { code: 'XLIS', name: 'Euronext Lisbon' },
  { code: 'XSWX', name: 'SIX Swiss Exchange' },
  { code: 'XSTO', name: 'Nasdaq Stockholm' },
  { code: 'XWAR', name: 'Warsaw Stock Exchange' },
  // Americas
  { code: 'XNAS', name: 'Nasdaq' },
  { code: 'XNYS', name: 'New York Stock Exchange' },
  { code: 'XTSE', name: 'Toronto Stock Exchange' },
  // Asia-Pacific
  { code: 'XTKS', name: 'Tokyo Stock Exchange' },
  { code: 'XHKG', name: 'Hong Kong Stock Exchange' },
  { code: 'XASX', name: 'Australian Securities Exchange' },
  { code: 'XSES', name: 'Singapore Exchange' },
]

/**
 * Yahoo/legacy exchange codes mapped to the canonical MIC in `EXCHANGES`
 * they refer to. Only unambiguous mappings whose target is curated are
 * listed; anything else stays free text.
 */
export const EXCHANGE_ALIASES: Record<string, string> = {
  MIL: 'XMIL',
  MOT: 'MOTX',
  XETRA: 'XETR',
  GER: 'XETR',
  LSE: 'XLON',
  PAR: 'XPAR',
  AMS: 'XAMS',
  BRU: 'XBRU',
  MCE: 'XMAD',
  BME: 'XMAD',
  ELI: 'XLIS',
  EBS: 'XSWX',
  EBM: 'XSWX',
  STO: 'XSTO',
  WAR: 'XWAR',
  NMS: 'XNAS',
  NGM: 'XNAS',
  NYS: 'XNYS',
  NYE: 'XNYS',
  ASE: 'XNYS',
  PCX: 'XNYS',
  TOR: 'XTSE',
  TYO: 'XTKS',
  FUK: 'XTKS',
  HKG: 'XHKG',
  ASX: 'XASX',
  SES: 'XSES',
}

/** Curated MIC codes keyed by their uppercase form (single lookup source). */
const byUpperCode = new Map(EXCHANGES.map((e) => [e.code.toUpperCase(), e]))

export interface ExchangeSuggestion {
  /** Text shown in the row: a canonical MIC or a Yahoo/legacy alias. */
  code: string
  /** Value written into the field when the row is picked (always the MIC). */
  target: string
  name: string
  label: string
}

/**
 * Rows for the exchange input: each curated MIC followed by the aliases
 * that map to it, so the conversion is visible next to its target.
 */
export const EXCHANGE_SUGGESTIONS: ExchangeSuggestion[] = EXCHANGES.flatMap((e) => [
  { code: e.code, target: e.code, name: e.name, label: `${e.code} — ${e.name}` },
  ...Object.entries(EXCHANGE_ALIASES)
    .filter(([, target]) => target === e.code)
    .map(([alias]) => ({
      code: alias,
      target: e.code,
      name: e.name,
      label: `${alias} → ${e.code} — ${e.name}`,
    })),
])

/** True when the code is one of the curated official MIC codes (case-insensitive). */
export function isCanonicalExchange(code: string): boolean {
  return byUpperCode.has(code.trim().toUpperCase())
}

/** Full curated name of an official MIC code, `undefined` for anything else. */
export function exchangeName(code: string): string | undefined {
  return byUpperCode.get(code.trim().toUpperCase())?.name
}

/**
 * Canonical MIC for a Yahoo/legacy or differently-cased code; free text
 * that matches nothing is returned trimmed but unchanged.
 */
export function canonicalExchange(value: string): string {
  const trimmed = value.trim()
  const upper = trimmed.toUpperCase()
  return byUpperCode.get(upper)?.code ?? EXCHANGE_ALIASES[upper] ?? trimmed
}
