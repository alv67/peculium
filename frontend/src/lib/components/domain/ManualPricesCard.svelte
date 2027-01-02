<script lang="ts">
  import { onMount } from 'svelte'
  import { t } from '#lib/i18n/index.svelte.js'
  import { toast } from '#lib/stores/toast.svelte.js'
  import { assetApi, type ManualPrice } from '#lib/services/api.js'
  import { formatCurrency, formatDate, quoteDivisor } from '#lib/format.js'
  import { Pencil, Trash2 } from 'lucide-svelte'
  import Badge from '#lib/components/ui/Badge.svelte'
  import Button from '#lib/components/ui/Button.svelte'
  import ConfirmDialog from '#lib/components/ui/ConfirmDialog.svelte'
  import DateInput from '#lib/components/ui/DateInput.svelte'
  import Field from '#lib/components/ui/Field.svelte'
  import Input from '#lib/components/ui/Input.svelte'
  import Table from '#lib/components/ui/Table.svelte'
  import THead from '#lib/components/ui/THead.svelte'
  import TBody from '#lib/components/ui/TBody.svelte'
  import Tr from '#lib/components/ui/Tr.svelte'
  import Th from '#lib/components/ui/Th.svelte'
  import Td from '#lib/components/ui/Td.svelte'

  /**
   * Manual prices section (EPIC J.1, #105): record dated closes by hand for
   * assets without an automatic feed (bonds, OTC certificates, pension funds,
   * time deposits). Mounted by the Data tab only when the asset's
   * `price_source` is `manual` or `none` — manual bars exist only for those.
   *
   * Self-contained like the other domain components that own their endpoint
   * pair: the compact insert form and the history table (newest date first)
   * run `GET/PUT/DELETE /assets/{id}/prices/manual`. The PUT upserts by date,
   * so "edit" just prefills the form with the row's values and saves the same
   * date. The list also includes read-only rows derived automatically from
   * buy/sell transactions (`source === 'transaction'`): no edit/delete
   * actions, a neutral badge by the date, and a `—` volume (their 0 is not a
   * real volume). A manual price saved on a transaction date replaces the
   * automatic row. Client-side validation mirrors the backend guards (no
   * future dates, close > 0); any backend 400 message surfaces through the
   * error toast. After every successful write the table reloads and
   * `refresh` (the shell's `refetchAssetData`) updates the quote strip and
   * the Overview price chart, which read the same history. Assets quoted per
   * 100 of nominal (`quoteDivisor(...) > 1`, mirroring the header label rule)
   * hold quotes, not cash amounts: the form and table label the value
   * "Quote"/"Corso" with a clean-price hint, and cells show the plain number
   * followed by a muted per-100 unit instead of a currency symbol.
   */
  let {
    assetId,
    currency,
    quoteDivisor: divisor,
    refresh,
  }: {
    assetId: string
    currency: string
    quoteDivisor?: string
    refresh: () => void
  } = $props()

  const per100 = $derived(quoteDivisor(divisor) > 1)

  // Same UTC-today recipe the transaction form uses for its date default;
  // matches the backend's (UTC) future-date guard.
  const today = new Date().toISOString().split('T')[0]

  let prices = $state<ManualPrice[]>([])
  let loading = $state(true)
  let saving = $state(false)
  // Date of the row currently loaded into the form for an edit; `null` means
  // the form is a fresh insert. The upsert needs no separate PUT path.
  let editingDate = $state<string | null>(null)
  let form = $state({ date: today, close: '', volume: '' })
  let errors = $state({ date: '', close: '' })
  let showDelete = $state(false)
  let deleteRow = $state<ManualPrice | null>(null)
  let deleting = $state(false)

  onMount(loadPrices)

  async function loadPrices(): Promise<void> {
    loading = true
    try {
      prices = await assetApi.manualPrices(assetId)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('asset.manualLoadFailed')
      toast.error(message)
    } finally {
      loading = false
    }
  }

  function validate(): boolean {
    errors = { date: '', close: '' }
    if (!form.date) errors.date = t('asset.manualDateRequired')
    else if (form.date > today) errors.date = t('asset.manualDateFuture')
    const close = Number(form.close)
    if (!form.close || !Number.isFinite(close) || close <= 0) {
      errors.close = t('asset.manualCloseInvalid')
    }
    return !errors.date && !errors.close
  }

  function resetForm(): void {
    editingDate = null
    form = { date: today, close: '', volume: '' }
    errors = { date: '', close: '' }
  }

  function startEdit(p: ManualPrice): void {
    editingDate = p.date
    form = { date: p.date, close: p.close, volume: p.volume === null ? '' : String(p.volume) }
    errors = { date: '', close: '' }
  }

  async function submit(): Promise<void> {
    if (!validate()) return
    saving = true
    try {
      // `volume` is omitted (not null) when the field is empty — the PUT
      // body carries it only when provided.
      const body: { date: string; close: string; volume?: number } = {
        date: form.date,
        close: form.close,
      }
      if (form.volume !== '') body.volume = Number(form.volume)
      await assetApi.saveManualPrice(assetId, body)
      toast.success(t('asset.manualSaved'))
      resetForm()
      await loadPrices()
      refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('common.saveFailed')
      toast.error(message)
    } finally {
      saving = false
    }
  }

  function requestDelete(p: ManualPrice): void {
    deleteRow = p
    showDelete = true
  }

  async function confirmDelete(): Promise<void> {
    if (!deleteRow) return
    deleting = true
    try {
      await assetApi.deleteManualPrice(assetId, deleteRow.date)
      toast.success(t('asset.manualDeleted'))
      if (editingDate === deleteRow.date) resetForm()
      await loadPrices()
      refresh()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('common.deleteFailed')
      toast.error(message)
    } finally {
      deleting = false
    }
  }
</script>

<div class="mb-6 rounded-card border-border bg-surface p-4 shadow-card">
  <h2 class="mb-1 font-semibold">{t('asset.manualPrice')}</h2>
  <p class="mb-4 text-sm text-muted-foreground">{t('asset.manualPriceHint')}</p>

  <div class="mb-4 flex flex-wrap items-end gap-3">
    <Field label={t('common.colDate')} class="w-40" error={errors.date || undefined}>
      <DateInput
        max={today}
        bind:value={form.date}
        error={errors.date || undefined}
        oninput={() => (errors.date = '')}
      />
    </Field>
    <Field
      label={per100 ? t('asset.manualQuoteField') : t('common.colPrice')}
      class={per100 ? 'w-56' : 'w-40'}
      error={errors.close || undefined}
    >
      <Input
        type="number"
        step="any"
        min="0"
        bind:value={form.close}
        error={errors.close || undefined}
        oninput={() => (errors.close = '')}
      />
    </Field>
    <Field label={t('asset.manualColVolume')} class="w-32">
      <!-- "Optional" in the placeholder: a wrapped label would push this
           control below the date and price inputs. -->
      <Input type="number" step="1" min="0" placeholder={t('common.optional')} bind:value={form.volume} />
    </Field>
    <div class="flex items-center gap-2">
      <Button disabled={saving} onclick={submit}>
        {editingDate ? t('common.save') : t('asset.manualAdd')}
      </Button>
      {#if editingDate}
        <Button variant="secondary" onclick={resetForm}>{t('common.cancel')}</Button>
      {/if}
    </div>
  </div>
  <!-- The per-100 hint sits under the whole row so every field keeps the
       same height and the inputs stay aligned. -->
  {#if per100}
    <p class="-mt-2 mb-4 text-xs text-muted-foreground">{t('asset.manualQuoteHint')}</p>
  {/if}

  {#if loading}
    <p class="text-sm text-muted-foreground">{t('common.loading')}</p>
  {:else if prices.length === 0}
    <p class="text-sm text-muted-foreground">{t('asset.manualEmpty')}</p>
  {:else}
    <div class="overflow-x-auto">
      <Table aria-label={t('asset.manualPrice')}>
        <THead>
          <Tr>
            <Th>{t('common.colDate')}</Th>
            <Th align="right">{per100 ? t('asset.manualColQuote') : t('common.colPrice')}</Th>
            <Th align="right">{t('asset.manualColVolume')}</Th>
            <Th align="right">{t('common.colActions')}</Th>
          </Tr>
        </THead>
        <TBody>
          {#each prices as p (p.date)}
            {@const fromTransaction = p.source === 'transaction'}
            <Tr>
              <Td>
                {formatDate(p.date)}
                {#if fromTransaction}
                  <Badge variant="neutral" class="ml-2 align-middle">
                    {t('asset.manualSourceTransaction')}
                  </Badge>
                {/if}
              </Td>
              {#if per100}
                <!-- Quote, not a cash amount: no currency symbol, plain
                     number with the same locale format as formatCurrency. -->
                <Td align="right">
                  {Number(p.close).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span class="ml-1 text-xs text-muted-foreground">{t('asset.manualPer100Unit')}</span>
                </Td>
              {:else}
                <Td align="right">{formatCurrency(p.close, currency)}</Td>
              {/if}
              <Td align="right">{fromTransaction ? '—' : (p.volume ?? '—')}</Td>
              <Td align="right">
                {#if !fromTransaction}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('asset.manualEditNamed', { date: p.date })}
                    onclick={() => startEdit(p)}
                  >
                    <Pencil class="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('asset.manualDeleteNamed', { date: p.date })}
                    onclick={() => requestDelete(p)}
                  >
                    <Trash2 class="h-4 w-4" aria-hidden="true" />
                  </Button>
                {/if}
              </Td>
            </Tr>
          {/each}
        </TBody>
      </Table>
    </div>
  {/if}
</div>

<ConfirmDialog
  bind:open={showDelete}
  variant="danger"
  title={t('asset.manualDelete')}
  message={t('asset.manualDeleteConfirm', { date: deleteRow?.date ?? '' })}
  confirmLabel={t('common.delete')}
  cancelLabel={t('common.cancel')}
  loading={deleting}
  onconfirm={confirmDelete}
/>
