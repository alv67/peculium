<script lang="ts">
  import { EXCHANGES } from '#lib/exchanges.js'
  import Input from '#lib/components/ui/Input.svelte'

  /**
   * Free-text exchange input with the curated ISO 10383 MIC list as native
   * `<datalist>` suggestions (`{code} — {name}` label, the code is what gets
   * submitted): the choice is guided, not forced — any legacy or other code
   * stays typeable and savable.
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

  const uid = $props.id()
  const listId = `${uid}-exchanges`
</script>

<Input bind:value {id} list={listId} class={className} />
<datalist id={listId}>
  {#each EXCHANGES as ex (ex.code)}
    <option value={ex.code}>{ex.code} — {ex.name}</option>
  {/each}
</datalist>
