<script lang="ts">
  import { EXCHANGES } from '#lib/exchanges.js'
  import Input from '#lib/components/ui/Input.svelte'
  import { cx } from '#lib/components/ui/utils.js'

  /**
   * Free-text exchange input with the curated ISO 10383 MIC list as a custom
   * suggestion dropdown (rows show `{code} — {name}`, picking submits the
   * code): a native `<datalist>` renders only in some browsers, this one works
   * everywhere, embedded webviews included. The choice is guided, not forced —
   * any legacy or other code stays typeable and savable.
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
      ? EXCHANGES.filter(
          (ex) =>
            ex.code.toLowerCase().includes(filter) || ex.name.toLowerCase().includes(filter),
        )
      : EXCHANGES,
  )

  function handleBlur(event: FocusEvent): void {
    // Keep the list open while focus moves to one of the suggestion buttons.
    const next = event.relatedTarget
    if (next instanceof Node && wrapper?.contains(next)) return
    open = false
  }

  function pick(code: string): void {
    // mousedown (blur-safe, also on browsers that don't focus buttons on
    // click) and click (keyboard) can both fire for one mouse press; pick is
    // idempotent and the list is gone after the first call.
    value = code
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
      {#each visible as ex (ex.code)}
        <button
          type="button"
          onmousedown={() => pick(ex.code)}
          onclick={() => pick(ex.code)}
          class={cx(
            'flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted',
            ex.code === value && 'bg-muted',
          )}
        >
          <span class="font-medium">{ex.code}</span>
          <span class="flex-1 truncate text-muted-foreground">{ex.name}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>
