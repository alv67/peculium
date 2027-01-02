export interface ExchangeOption {
  code: string
  name: string
}

/**
 * Curated ISO 10383 MIC snapshot (reduced list) suggested by the exchange
 * input. The array defines the suggestion order (Italy · Europe · Americas ·
 * Asia-Pacific). Values coming from Yahoo or legacy data (MIL, GER, NMS, …)
 * are intentionally not listed: the field stays free text, and the Assets
 * list flags any code outside this list as unofficial.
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

/** True when the code is one of the curated official MIC codes. */
export function isCanonicalExchange(code: string): boolean {
  return EXCHANGES.some((e) => e.code === code)
}
