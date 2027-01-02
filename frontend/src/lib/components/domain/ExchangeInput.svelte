<script lang="ts">
  import { EXCHANGE_SUGGESTIONS, type ExchangeSuggestion } from '#lib/exchanges.js'
  import Input from '#lib/components/ui/Input.svelte'
  import { cx } from '#lib/components/ui/utils.js'

  /**
   * Free-text exchange input with a custom suggestion dropdown over the
   * curated ISO 10383 MIC list and its Yahoo/legacy aliases (rows show
   * `{code} — {name}`, aliases show the target MIC; picking always submits
   * the canonical code): a native `<datalist>` renders only in some browsers,
   * this one works everywhere, embedded webviews included. The choice is
   * guided, not forced — any other free value stays typeable and savable, and
   * is never rewritten without an explicit pick.
   */
  let {
    value = $bindable(''),
    id = undefined,
    class: className = '',
  }: {
    value?: string
    id?: string
    class?: string
  } = $props()

  let wrapper = $state<HTMLDivElement | null>(null)
  let open = $state(false)

  const filter = $derived(value.trim().toLowerCase())
  const visible = $derived(
    filter
      ? EXCHANGE_SUGGESTIONS.filter(
          (s) =>
            s.code.toLowerCase().includes(filter) ||
            s.target.toLowerCase().includes(filter) ||
            s.name.toLowerCase().includes(filter),
        )
      : EXCHANGE_SUGGESTIONS,
  )

  function handleBlur(event: FocusEvent): void {
    // Keep the list open while focus moves to one of the suggestion buttons.
    const next = event.relatedTarget
    if (next instanceof Node && wrapper?.contains(next)) return
    open = false
  }

  function pick(suggestion: ExchangeSuggestion): void {
    // mousedown (blur-safe, also on browsers that don't focus buttons on
    // click) and click (keyboard) can both fire for one mouse press; pick is
    // idempotent and the list is gone after the first call. Aliases write
    // their canonical MIC (typing MIL, picking it saves XMIL).
    value = suggestion.target
    open = false
  }

  function handleKeydown(event: KeyboardEvent): void {
    // Enter keeps its native behaviour (saving the typed free value): there is
    // no highlighted row to accept, so it must never rewrite the text.
    if (event.key === 'Escape') open = false
  }
</script>

<div bind:this={wrapper} class="relative">
  <Input
    bind:value
    {id}
    class={className}
    oninput={() => (open = true)}
    onfocus={() => (open = true)}
    onblur={handleBlur}
    onkeydown={handleKeydown}
  />

  {#if open && visible.length > 0}
    <div
      class="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-card border border-border bg-surface shadow-raised"
    >
      {#each visible as s (s.code)}
        <button
          type="button"
          onmousedown={() => pick(s)}
          onclick={() => pick(s)}
          class={cx(
            'flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted',
            s.code === value && 'bg-muted',
          )}
        >
          <span class="font-medium">{s.code}</span>
          <span class="flex-1 truncate text-muted-foreground">
            {s.code === s.target ? s.name : `${s.target} — ${s.name}`}
          </span>
        </button>
      {/each}
    </div>
  {/if}
</div>
