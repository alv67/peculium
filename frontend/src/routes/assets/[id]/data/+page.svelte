<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.js'
  import type { MessageKey } from '#lib/i18n/index.svelte.js'
  import { ASSET_TYPES, ASSET_CLASSES, assetTypeLabel, assetClassLabel, quoteDivisor } from '#lib/format.js'
  import { CANONICAL_COUNTRIES, countryDisplayName } from '#lib/countryNames.js'
  import { History, RefreshCw, Trash2 } from 'lucide-svelte'
  import Button from '#lib/components/ui/Button.svelte'
  import DateInput from '#lib/components/ui/DateInput.svelte'
  import Spinner from '#lib/components/ui/Spinner.svelte'
  import Select from '#lib/components/ui/Select.svelte'
  import ManualPricesCard from '#lib/components/domain/ManualPricesCard.svelte'
  import Textarea from '#lib/components/ui/Textarea.svelte'
  import { getAssetPage } from '../context'

  /**
   * Data tab (EPIC K.4b, spec §6.3): the "curate the data" job — the old
   * "Caratteristiche" card as an editable metadata form (same fields, same
   * dirty-save: `hasChanges` enables "Salva modifiche", the PATCH lives in
   * the layout and prefills still sync `form.isin` from here), the
   * `price_source` selector, the danger zone (Yahoo meta refresh / full
   * history backfill / delete asset — the same layout-owned actions as the
   * header `⋯` menu, sharing their busy spinners), the EPIC J.1 Manual
   * prices section (live only for `manual`/`none` price sources) and the
   * J.2 fixed-income metadata form.
   */
  const ctx = getAssetPage()

  /** Canonical country codes ordered by display name — same list and ordering
   *  as the geo modal's add-country select. */
  const sortedCountryCodes = [...CANONICAL_COUNTRIES].sort((a, b) =>
    countryDisplayName(a).localeCompare(countryDisplayName(b), 'it'),
  )

  const fixedIncomeFields: Record<string, { key: string; label: MessageKey }[]> = {
    bond: [
      { key: 'coupon_rate', label: 'asset.attrCouponRate' },
      { key: 'rating', label: 'asset.attrRating' },
    ],
    certificate: [
      { key: 'certificate_type', label: 'asset.attrCertificateType' },
      { key: 'underlying', label: 'asset.attrUnderlying' },
      { key: 'strike', label: 'asset.attrStrike' },
      { key: 'barrier', label: 'asset.attrBarrier' },
      { key: 'coupon_rate', label: 'asset.attrCouponRate' },
    ],
    cash: [
      { key: 'deposit_rate', label: 'asset.attrDepositRate' },
      { key: 'deposit_frequency', label: 'asset.attrDepositFrequency' },
    ],
  }
</script>

{#snippet countryOptions(current: string)}
  <option value="">{t('asset.countryNone')}</option>
  {#if current && !CANONICAL_COUNTRIES.includes(current)}
    <!-- Legacy free-text value that is not a canonical code (e.g. "UK"):
         kept selectable, labelled by code, so it is never silently erased. -->
    <option value={current}>{current}</option>
  {/if}
  {#each sortedCountryCodes as code (code)}
    <option value={code}>{code} — {countryDisplayName(code)}</option>
  {/each}
{/snippet}

{#if ctx.asset}
  <div class="mb-6 rounded-card border-border bg-surface p-4 shadow-card">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 class="font-semibold">{t('asset.characteristics')}</h2>
      <Button onclick={ctx.saveAsset} disabled={!ctx.hasChanges || ctx.saving}>
        {ctx.saving ? t('common.saving') : t('common.saveChanges')}
      </Button>
    </div>
    <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
      <div>
        <label for="asset-ticker" class="mb-1 block text-xs font-medium text-muted-foreground">{t('positions.colTicker')}</label>
        <input
          id="asset-ticker"
          type="text"
          bind:value={ctx.form.ticker}
          class="w-full rounded-control border border-input px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label for="asset-isin" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factIsin')}</label>
        <input
          id="asset-isin"
          type="text"
          bind:value={ctx.form.isin}
          class="w-full rounded-control border border-input px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label for="asset-name" class="mb-1 block text-xs font-medium text-muted-foreground">{t('chartView.colName')}</label>
        <input
          id="asset-name"
          type="text"
          bind:value={ctx.form.name}
          class="w-full rounded-control border border-input px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label for="asset-type" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factType')}</label>
        <Select id="asset-type" bind:value={ctx.form.type}>
          {#each ASSET_TYPES as value (value)}
            <option value={value}>{assetTypeLabel(value)}</option>
          {/each}
        </Select>
      </div>
      <div>
        <label for="asset-currency" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factCurrency')}</label>
        <input
          id="asset-currency"
          type="text"
          bind:value={ctx.form.currency}
          class="w-full rounded-control border border-input px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label for="asset-exchange" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factExchange')}</label>
        <input
          id="asset-exchange"
          type="text"
          bind:value={ctx.form.exchange}
          class="w-full rounded-control border border-input px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label for="asset-class" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factClass')}</label>
        <Select id="asset-class" bind:value={ctx.form.asset_class}>
          {#each ASSET_CLASSES as value (value)}
            <option value={value}>{assetClassLabel(value)}</option>
          {/each}
        </Select>
      </div>
      <div>
        <label for="asset-country" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.colCountry')}</label>
        <Select id="asset-country" bind:value={ctx.form.country}>
          {@render countryOptions(ctx.form.country)}
        </Select>
      </div>
      <div>
        <label for="asset-price-source" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factPriceSource')}</label>
        <Select id="asset-price-source" bind:value={ctx.form.price_source}>
          <option value="yahoo">{t('asset.priceSourceYahoo')}</option>
          <option value="manual">{t('asset.priceSourceManual')}</option>
          <option value="none">{t('asset.priceSourceNone')}</option>
        </Select>
      </div>
    </div>

    {#if ctx.form.type === 'bond' || ctx.form.type === 'certificate' || ctx.form.type === 'cash'}
      <div class="mt-5 border-t border-border pt-4">
        <h3 class="mb-3 text-sm font-semibold">{t('asset.fixedIncome')}</h3>
        <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
          <div>
            <label for="asset-issuer" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factIssuer')}</label>
            <input id="asset-issuer" type="text" bind:value={ctx.form.issuer} class="w-full rounded-control border border-input px-3 py-2 text-sm" />
          </div>
          <div>
            <label for="asset-issuer-country" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factIssuerCountry')}</label>
            <Select id="asset-issuer-country" bind:value={ctx.form.issuer_country}>
              {@render countryOptions(ctx.form.issuer_country)}
            </Select>
          </div>
          <div>
            <label for="asset-maturity" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factMaturity')}</label>
            <DateInput id="asset-maturity" bind:value={ctx.form.maturity_date} />
          </div>
          {#if ctx.form.type === 'bond'}
            <div>
              <label for="asset-issuer-type" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.factIssuerType')}</label>
              <!-- Explicit value + onchange: a missing key would otherwise
                   bind `undefined` to the select on the first render. -->
              <Select
                id="asset-issuer-type"
                value={ctx.form.attributes.issuer_type ?? ''}
                onchange={(e) => (ctx.form.attributes.issuer_type = e.currentTarget.value)}
              >
                <option value="">{t('asset.issuerTypeUnknown')}</option>
                <option value="sovereign">{t('asset.issuerTypeSovereign')}</option>
                <option value="corporate">{t('asset.issuerTypeCorporate')}</option>
                <option value="supranational">{t('asset.issuerTypeSupranational')}</option>
                <option value="agency">{t('asset.issuerTypeAgency')}</option>
                <option value="municipal">{t('asset.issuerTypeMunicipal')}</option>
              </Select>
            </div>
          {/if}
          {#each fixedIncomeFields[ctx.form.type] ?? [] as field (field.key)}
            <div>
              <label for="asset-attribute-{field.key}" class="mb-1 block text-xs font-medium text-muted-foreground">{t(field.label)}</label>
              <input id="asset-attribute-{field.key}" type="text" bind:value={ctx.form.attributes[field.key]} class="w-full rounded-control border border-input px-3 py-2 text-sm" />
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Advanced parameters: the home of the special per-asset settings,
         visible for every asset type. Currently one control: the quote
         divisor, mapping the checkbox to the `quote_divisor` decimal string
         (100 when the price is quoted per 100 of nominal, 1 otherwise). -->
    <details class="mt-5 border-t border-border pt-4">
      <summary class="cursor-pointer text-sm font-semibold">{t('asset.advancedParams')}</summary>
      <div class="mt-3 space-y-1">
        <label class="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            class="h-4 w-4 rounded border-input"
            checked={quoteDivisor(ctx.form.quote_divisor) !== 1}
            onchange={(e) => (ctx.form.quote_divisor = e.currentTarget.checked ? '100' : '1')}
          />
          {t('asset.quotePer100')}
        </label>
        <p class="text-xs text-muted-foreground">
          {t('asset.quoteDivisorEffective', { value: quoteDivisor(ctx.form.quote_divisor) })}
        </p>
      </div>
    </details>

    <!-- Free-text notes for every asset type: coupon steps, indexation,
         clauses or tax details that no calculation reads yet. Saved with the
         same "Save changes" button, through the attributes JSONB. -->
    <div class="mt-5 border-t border-border pt-4">
      <label for="asset-notes" class="mb-1 block text-xs font-medium text-muted-foreground">{t('asset.notes')}</label>
      <Textarea
        id="asset-notes"
        value={ctx.form.attributes.notes ?? ''}
        placeholder={t('asset.notesPlaceholder')}
        rows={3}
        oninput={(e) => (ctx.form.attributes.notes = e.currentTarget.value)}
      />
      <p class="mt-1 text-xs text-muted-foreground">{t('asset.notesHint')}</p>
    </div>
  </div>

  <!-- Danger zone (spec §6.3): the three layout-owned actions the old
       "Caratteristiche" `⋮` menu carried — the only place they live now that
       the duplicated header `⋯` menu was removed (#117); the busy spinners
       and the delete confirmation are shared layout state. -->
  <div class="mb-6 rounded-card border-border bg-surface p-4 shadow-card">
    <h2 class="mb-2 font-semibold">{t('asset.dangerZone')}</h2>
    <div class="flex flex-wrap items-center gap-2">
      <Button variant="secondary" disabled={ctx.refreshingMeta} onclick={ctx.refreshFromYahoo}>
        {#if ctx.refreshingMeta}
          <Spinner size="sm" />
        {:else}
          <RefreshCw class="h-4 w-4" aria-hidden="true" />
        {/if}
        {t('asset.refreshMeta')}
      </Button>
      <Button variant="secondary" disabled={ctx.backfillingHistory} onclick={ctx.backfillHistory}>
        {#if ctx.backfillingHistory}
          <Spinner size="sm" />
        {:else}
          <History class="h-4 w-4" aria-hidden="true" />
        {/if}
        {t('asset.backfillHistory')}
      </Button>
      <Button variant="danger" disabled={ctx.asset.in_use} onclick={ctx.requestDelete}>
        <Trash2 class="h-4 w-4" aria-hidden="true" />
        {t('asset.delete')}
      </Button>
      {#if ctx.asset.in_use}
        <!-- `in_use` (derived from transactions): the backend refuses the
             delete with 409, so the button stays disabled with the reason. -->
        <span class="text-xs text-muted-foreground">{t('asset.deleteInUseHint')}</span>
      {/if}
    </div>
  </div>

  <!-- EPIC J.1 (manual price entry, #105): a live section for assets without
       an automatic feed — the manual endpoints exist only for `manual`/`none`
       price sources, so the section renders only for them. -->
  {#if ctx.asset.price_source === 'manual' || ctx.asset.price_source === 'none'}
    <ManualPricesCard
      assetId={ctx.id ?? ''}
      currency={ctx.currency}
      quoteDivisor={ctx.asset.quote_divisor}
      refresh={ctx.refetchAssetData}
    />
  {/if}

{/if}
