import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.js'

const currencySymbols: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CHF: 'CHF',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CNY: '¥',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
  PLN: 'zł',
  KRW: '₩',
  INR: '₹',
  BRL: 'R$',
  MXN: 'MX$',
  SGD: 'S$',
  NZD: 'NZ$',
  HKD: 'HK$',
  TRY: '₺',
  RUB: '₽',
  ZAR: 'R',
}

export function currencySymbol(code: string): string {
  return currencySymbols[code] || code
}

export function formatCurrency(amount: number | string, currency: string = 'USD'): string {
  const sym = currencySymbol(currency)
  const val = typeof amount === 'string' ? Number(amount) : amount
  return `${sym}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatPercent(value: number | string): string {
  const val = typeof value === 'string' ? Number(value) : value
  return `${val.toFixed(2)}%`
}

/** Like `formatPercent` but always prefixes an explicit `+` on positive
 * values (e.g. `+3.42%`), used by the dashboard return chart tooltips where
 * the sign carries the meaning. */
export function formatSignedPercent(value: number | string): string {
  const val = typeof value === 'string' ? Number(value) : value
  return `${val > 0 ? '+' : ''}${val.toFixed(2)}%`
}

/** Human-scale a millisecond duration: `842 ms` → `1.4 s` → `2m 5s`;
 * null/0 (unfinished or instant) renders the shared em-dash placeholder. */
export function formatDuration(ms?: number | null): string {
  if (!ms || ms < 1) return '—'
  if (ms < 1000) return `${ms} ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`
  return `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`
}

// ── Quote divisor ───────────────────────────────────────────────────────────

/** Effective quote divisor from an asset's `quote_divisor` decimal string
 *  ("100" when the price is quoted per 100 of nominal): missing or malformed
 *  values fall back to 1, so per-unit quotes pass through unchanged. Every
 *  display conversion by the divisor goes through this single helper. */
export function quoteDivisor(value?: string | null): number {
  const d = Number(value)
  return Number.isFinite(d) && d > 0 ? d : 1
}

// ── Locale-aware dates ──────────────────────────────────────────────────────
// Dates display and are typed in the *app* language (`it` → dd/mm/yyyy,
// `en` → mm/dd/yyyy), never the browser's. The stored/transport form is
// always ISO `YYYY-MM-DD`.

/** Coerce any accepted input to a local `Date`. ISO date strings (with or
 *  without a trailing time) are split manually so the calendar day the user
 *  stored is the one displayed, whatever the machine timezone. */
function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') return new Date(value)
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Display a date in the active app locale: `dd/mm/yyyy` for Italian,
 *  `mm/dd/yyyy` for English (Intl decides the order, zero-padded). Reads the
 *  reactive locale, so callers re-render on language changes. Invalid or
 *  empty values render the empty string. */
export function formatDate(value: string | number | Date | null | undefined): string {
  const date = toDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(locale.current, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

/** Short month + year label in the app locale ("Jun 2025" / "giu 2025"),
 *  used by the monthly chart axes. */
export function formatMonth(date: Date): string {
  return date.toLocaleDateString(locale.current, { month: 'short', year: 'numeric' })
}

/** Text-input placeholder matching `formatDate`'s shape per locale. */
export function datePlaceholder(): string {
  return locale.current === 'it' ? 'gg/mm/aaaa' : 'mm/dd/yyyy'
}

/** Cached "day comes first" lookup of the active locale's display order. */
let dayFirstCache: [string, boolean] | null = null
function localeDayFirst(): boolean {
  if (dayFirstCache && dayFirstCache[0] === locale.current) return dayFirstCache[1]
  const parts = new Intl.DateTimeFormat(locale.current, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(2000, 0, 1))
  const first = parts.find((p) => p.type === 'day' || p.type === 'month')
  const dayFirst = first?.type === 'day'
  dayFirstCache = [locale.current, dayFirst]
  return dayFirst
}

/**
 * Parse a typed date in the active locale's display format (`dd/mm/yyyy` /
 * `mm/dd/yyyy`, separators `/`, `.` or `-`), or ISO `yyyy-mm-dd` (a
 * 4-digit year first means ISO, last means the locale's display order),
 * accepting 1- or 2-digit day/month. A bare 8-digit run (mobile numeric
 * keyboards lack the separator) reads as the locale order in fixed 2-2-4
 * widths. Returns the ISO string, or `null` for invalid or non-existent
 * dates (31/02, month 13, garbage, empty).
 */
export function parseDateInput(text: string): string | null {
  const groups = (text ?? '').trim().split(/\D+/).filter(Boolean)
  let y: number, m: number, d: number
  if (groups.length === 1 && /^\d{8}$/.test(groups[0])) {
    const s = groups[0]
    const a = Number(s.slice(0, 2))
    const b = Number(s.slice(2, 4))
    const dayFirst = localeDayFirst()
    d = dayFirst ? a : b
    m = dayFirst ? b : a
    y = Number(s.slice(4))
  } else if (groups.length !== 3 || !groups.every((g) => /^\d+$/.test(g))) {
    return null
  } else if (groups[0].length === 4) {
    ;[y, m, d] = groups.map(Number)
  } else if (groups[2].length === 4) {
    const [a, b] = groups.map(Number)
    const dayFirst = localeDayFirst()
    d = dayFirst ? a : b
    m = dayFirst ? b : a
    y = Number(groups[2])
  } else {
    return null
  }
  if (!Number.isInteger(y) || y < 1000 || y > 9999) return null
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null
  }
  return isoOf(date)
}

/** Local `Date` → ISO `YYYY-MM-DD` (zero-padded, machine-timezone safe
 * because it reads the calendar fields back). */
function isoOf(date: Date): string {
  const pad = (n: number, size = 2): string => String(n).padStart(size, '0')
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today's local calendar day as an ISO `YYYY-MM-DD` string. */
export function todayISO(): string {
  return isoOf(new Date())
}

/** A segment of the date, as edited by the arrow keys in `ui/DateInput`. */
export type DateSegment = 'day' | 'month' | 'year'

/**
 * Which segment of the displayed `text` the caret at `pos` edits: the digit
 * run containing (or just after) the caret, mapped through the locale's
 * display order; a 4-digit first run means ISO order (year first). With no
 * digits typed yet it returns the locale's first segment, so an empty field
 * still steps today's day (it) or month (en).
 */
export function dateSegmentAt(text: string, pos: number): DateSegment {
  const starts: number[] = []
  const widths: number[] = []
  const re = /\d+/g
  for (let m = re.exec(text); m; m = re.exec(text)) {
    starts.push(m.index)
    widths.push(m[0].length)
  }
  const order: DateSegment[] =
    widths[0] === 4
      ? ['year', 'month', 'day']
      : localeDayFirst()
        ? ['day', 'month', 'year']
        : ['month', 'day', 'year']
  if (!starts.length) return order[0]
  const idx = starts.findIndex((s, i) => pos <= s + (widths[i] ?? 0))
  return order[Math.min(idx === -1 ? starts.length - 1 : idx, 2)]
}

/** The `[start, end]` caret range that selects `segment` inside a
 * `formatDate`-formatted string (zero-padded 2-digit day/month, 4-digit
 * year last). `shortcut:` assumes the app's it/en locales, whose Intl
 * output always has this exact width; extend the table if a locale with a
 * different shape is ever added. */
export function dateSegmentRange(segment: DateSegment): [number, number] {
  if (segment === 'year') return [6, 10]
  const dayFirst = localeDayFirst()
  if (segment === 'day') return dayFirst ? [0, 2] : [3, 5]
  return dayFirst ? [3, 5] : [0, 2]
}

/**
 * Shift one segment of an ISO date by `delta`, like the native date-field
 * keyboard: day rolls over months and years (31 Jan +1 → 1 Feb); month
 * wraps at year end clamping the day to the target month's length (31 Jan
 * +1 month → 28/29 Feb); year clamps 29 Feb → 28 Feb in non-leap years.
 * Returns the input unchanged when the result would leave years 1000–9999.
 */
export function shiftDateSegment(iso: string, segment: DateSegment, delta: number): string {
  const [y = 0, m = 0, d = 0] = iso.split('-').map(Number)
  let date: Date
  if (segment === 'day') {
    date = new Date(y, m - 1, d + delta)
  } else if (segment === 'month') {
    const ty = y + Math.floor((m - 1 + delta) / 12)
    const tm = (((m - 1 + delta) % 12) + 12) % 12
    date = new Date(ty, tm, Math.min(d, new Date(ty, tm + 1, 0).getDate()))
  } else {
    const ty = Math.min(9999, Math.max(1000, y + delta))
    date = new Date(ty, m - 1, Math.min(d, new Date(ty, m, 0).getDate()))
  }
  return date.getFullYear() >= 1000 && date.getFullYear() <= 9999 ? isoOf(date) : iso
}

// ── Localized asset vocabulary (types, classes, price sources) ──────────────
// Raw backend values render through the active locale via `t()`, so chips,
// quick facts, selects and donut slices all follow the interface language.

/** Type values offered by the Type selects (Data tab + create-asset modal).
 * Any value outside the list still gets a localized label from the tables
 * below. */
export const ASSET_TYPES = [
  'stock',
  'etf',
  'bond',
  'mutual_fund',
  'crypto',
  'commodity',
  'cash',
  'certificate',
] as const

/** Class values offered by the Data-tab Class select. */
export const ASSET_CLASSES = [
  'equity',
  'bond',
  'commodity',
  'currency',
  'crypto',
  'real_estate',
  'mixed',
  'other',
] as const

const ASSET_TYPE_KEYS: Record<string, MessageKey> = {
  stock: 'asset.typeStock',
  etf: 'asset.typeEtf',
  bond: 'asset.typeBond',
  mutual_fund: 'asset.typeMutualFund',
  crypto: 'asset.typeCrypto',
  commodity: 'asset.typeCommodity',
  cash: 'asset.typeCash',
  certificate: 'asset.typeCertificate',
}

const ASSET_CLASS_KEYS: Record<string, MessageKey> = {
  equity: 'asset.classEquity',
  bond: 'asset.classBond',
  commodity: 'asset.classCommodity',
  currency: 'asset.classCurrency',
  crypto: 'asset.classCrypto',
  real_estate: 'asset.classRealEstate',
  mixed: 'asset.classMixed',
  other: 'asset.classOther',
}

const PRICE_SOURCE_KEYS: Record<string, MessageKey> = {
  yahoo: 'asset.priceSourceYahoo',
  manual: 'asset.priceSourceManual',
  none: 'asset.priceSourceNone',
}

/** Resolve a raw backend value to its localized label; values absent from
 * the table fall back to the raw string so nothing ever disappears. The
 * `t()` call reads the reactive locale, so callers re-render on language
 * changes. */
function localizedValue(keys: Record<string, MessageKey>, value: string): string {
  const key = keys[value]
  return key === undefined ? value : t(key)
}

export function assetTypeLabel(type: string): string {
  return localizedValue(ASSET_TYPE_KEYS, type)
}

export function assetClassLabel(cls: string): string {
  return localizedValue(ASSET_CLASS_KEYS, cls)
}

export function priceSourceLabel(source: string): string {
  return localizedValue(PRICE_SOURCE_KEYS, source)
}
