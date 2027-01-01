<script lang="ts">
  import { Calendar } from 'lucide-svelte'
  import { tick } from 'svelte'
  import { t } from '#lib/i18n/index.svelte.js'
  import {
    datePlaceholder,
    dateSegmentAt,
    dateSegmentRange,
    formatDate,
    parseDateInput,
    shiftDateSegment,
    todayISO,
  } from '#lib/format.js'
  import { cx } from './utils'

  /**
   * Locale-aware date field (#336): a text input showing the date in the
   * app language (`dd/mm/yyyy` in Italian, `mm/dd/yyyy` in English) while the
   * bound `value` stays an ISO `YYYY-MM-DD` string, so payloads are unchanged.
   * Typed text commits as soon as it parses; an unparsable text is left
   * visible on blur so the user sees what they wrote. Arrow keys edit the
   * field like the native one: left/right move the caret, up/down step the
   * day, month or year segment under it. A calendar button opens
   * the native picker through a hidden `<input type="date">`: it focuses that
   * input first so Safari can dismiss the picker (WebKit bug 261743), then
   * calls `showPicker()`, with a click fallback on browsers that lack it.
   *
   * Visual recipe mirrors `ui/Input` (`error` flips the border and sets
   * `aria-invalid`); the caller's `class` lands on the wrapper (the control
   * itself is always `w-full`).
   */
  let {
    value = $bindable(''),
    error = undefined,
    id = undefined,
    disabled = false,
    ariaLabel = undefined,
    class: className = '',
    /** Bounds for the native picker (the typed path is validated on parse). */
    min = undefined,
    max = undefined,
    /** Fires on every keystroke (call sites clear their field error). */
    oninput = undefined,
    /** Fires with the new ISO date whenever the field commits a parsed value. */
    onchange = undefined,
  }: {
    value?: string
    /** Validation message: switches the border to `negative` and sets `aria-invalid`. */
    error?: string
    id?: string
    disabled?: boolean
    ariaLabel?: string
    class?: string
    min?: string
    max?: string
    oninput?: () => void
    onchange?: (value: string) => void
  } = $props()

  let picker = $state<HTMLInputElement | null>(null)
  let text = $state(formatDate(value))
  /** ISO this component last produced: a `value` that differs from it comes
   * from the parent (prefill/reset) and re-syncs the display. `raw` marks
   * text the user is editing, which only such external changes may overwrite. */
  let emitted = $state(value)
  let raw = $state(false)

  $effect(() => {
    // `formatDate` reads the reactive locale, so this also re-runs (and
    // reformats a committed field) when the app language changes.
    const display = value ? formatDate(value) : ''
    const external = value !== emitted
    if (raw && !external) return
    emitted = value
    raw = false
    text = display
  })

  function commit(iso: string): void {
    emitted = iso
    value = iso
    onchange?.(iso)
  }

  function handleInput(): void {
    raw = true
    oninput?.()
    const iso = parseDateInput(text)
    if (iso) commit(iso)
  }

  function handleBlur(): void {
    // Valid text: drop `raw` so the effect reformats it to the locale shape.
    // An emptied field commits `''` (like a cleared native input). Invalid
    // text stays as typed.
    if (text.trim() === '') {
      commit('')
      raw = false
      return
    }
    if (parseDateInput(text)) raw = false
  }

  function handlePicker(e: Event): void {
    const input = e.currentTarget as HTMLInputElement
    const iso = input.value
    // Release the picker on every browser: Safari dismisses it only when its
    // input loses focus (WebKit bug 261743), and `change` is the moment the
    // user is done picking.
    input.blur()
    if (!iso) return
    raw = false
    commit(iso)
  }

  /**
   * Native-style segment stepping: ArrowUp/ArrowDown change only the day,
   * month or year under the caret (locale display order), committing through
   * the same path as typed input, then re-select that segment so repeated
   * presses keep working on it. The base date is the parsed text, else the
   * committed `value`, else today — so an empty or mid-edit field still
   * steps. ArrowLeft/Right keep the plain text caret movement.
   */
  async function handleKeydown(e: KeyboardEvent): Promise<void> {
    if (disabled || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return
    const el = e.target as HTMLInputElement
    const segment = dateSegmentAt(el.value, el.selectionStart ?? 0)
    e.preventDefault()
    const base = parseDateInput(el.value) || value || todayISO()
    const next = shiftDateSegment(base, segment, e.key === 'ArrowUp' ? 1 : -1)
    raw = false
    commit(next)
    text = formatDate(next)
    await tick()
    const [start, end] = dateSegmentRange(segment)
    el.setSelectionRange(start, end)
  }

  function openPicker(): void {
    const el = picker
    if (!el) return
    // Focus the hidden input first: WebKit only dismisses a `showPicker()`
    // calendar on blur of the focused input it belongs to (WebKit bug
    // 261743), so an unfocused one stays open forever on Safari.
    el.focus()
    try {
      el.showPicker()
    } catch {
      // Older browsers (e.g. Safari): opening the native input directly
      // still lets the user pick a date.
      el.click()
    }
  }
</script>

<div class={cx('relative', className)}>
  <input
    {id}
    type="text"
    inputmode="numeric"
    autocomplete="off"
    placeholder={datePlaceholder()}
    aria-label={ariaLabel}
    aria-invalid={error ? true : undefined}
    {disabled}
    bind:value={text}
    oninput={handleInput}
    onblur={handleBlur}
    onkeydown={handleKeydown}
    class={cx(
      'w-full rounded-control border bg-surface px-3 py-2 pr-9 text-sm text-foreground',
      'placeholder:text-muted-foreground focus-ring',
      'disabled:cursor-not-allowed disabled:opacity-50',
      error ? 'border-negative' : 'border-input',
    )}
  />
  <!-- Native picker partner: rendered (so showPicker works) but invisible
       and click-through; `min`/`max` bound the calendar it opens. -->
  <input
    bind:this={picker}
    type="date"
    class="pointer-events-none absolute inset-0 h-full w-full cursor-default opacity-0"
    tabindex="-1"
    aria-hidden="true"
    value={value}
    {min}
    {max}
    onchange={handlePicker}
  />
  <button
    type="button"
    {disabled}
    aria-label={t('common.pickDate')}
    onclick={openPicker}
    class="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
  >
    <Calendar class="h-4 w-4" aria-hidden="true" />
  </button>
</div>
