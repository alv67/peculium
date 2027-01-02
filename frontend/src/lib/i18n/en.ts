/**
 * English dictionary (EPIC K.1b, decision D1) — the canonical shape every
 * locale must match. Keys live in a two-level nested structure (`group.key`
 * in the file); `index.svelte.ts` flattens them into dot-joined lookup keys
 * (`nav.dashboard`) exposed through the `MessageKey` union, so `t()` calls
 * are checked at compile time and `it.ts` cannot drift (it is verified with
 * `satisfies Dictionary`).
 *
 * Conventions:
 * - add new strings here first, then mirror them in `it.ts`;
 * - every new string from K.1 on ships in both languages; legacy pages keep
 *   their mixed EN/IT copy until their own migration sweep (progressive);
 * - values are plain strings with optional `{name}` placeholders; labels
 *   use sentence case without trailing punctuation.
 */
export const en = {
  common: {
    language: 'Language',
    /** Generic confirm-dialog labels (used e.g. by the portfolio delete). */
    delete: 'Delete',
    cancel: 'Cancel',
    /** Positive ConfirmDialog fallback (paired with `cancel`). */
    confirm: 'Confirm',
    /** Close affordance on sheets/dialogs (e.g. the transaction sheet, K.4c). */
    close: 'Close',
    /** Held-asset count line (dashboard portfolio cards, portfolio detail). */
    assetCount: '{count} assets',
    /** Column headers shared by the positions and transactions tables. */
    colAsset: 'Asset',
    colDate: 'Date',
    /** Accessible label of the `ui/DateInput` calendar button. */
    pickDate: 'Pick a date',
    colType: 'Type',
    colQty: 'Qty',
    colPrice: 'Price',
    colValue: 'Value',
    colTotal: 'Total',
    colActions: 'Actions',
    /** Code label of the currencies form and table. */
    colCode: 'Code',
    /** Pagination footer buttons of the transactions table. */
    previous: 'Previous',
    next: 'Next',
    /** Row-range readout next to the pagination buttons ("1–20 of 137",
     *  empty variant when the window has no rows). */
    rangeLabel: '{from}–{to} of {total}',
    rangeEmpty: '0 of {total}',
    /** Progress line shown while a list/table is still loading. */
    loading: 'Loading…',
    /** Default empty-state title of the generic async card shell. */
    nothingHere: 'Nothing here yet',
    /** Retry action on error states (AsyncCard error surface). */
    retry: 'Retry',
    /** Generic form-button labels shared by the create/edit dialogs. */
    create: 'Create',
    save: 'Save',
    saving: 'Saving…',
    saveChanges: 'Save changes',
    /** Hint rendered under an optional form-field label. */
    optional: 'optional',
    /** Generic failure fallbacks when the API carries no message. */
    deleteFailed: 'Delete failed',
    saveFailed: 'Save failed',
    createFailed: 'Create failed',
    somethingWentWrong: 'Something went wrong',
  },
  /**
   * Accessible names baked into the generic primitives (spinner, modal,
   * toast, drawer/sheet, tabs). Screen-reader-only copy, never shown.
   */
  a11y: {
    loading: 'Loading',
    closeDialog: 'Close dialog',
    dismissNotification: 'Dismiss notification',
    /** Default ✕ name of the drawer/sheet pair (callers may override). */
    closePanel: 'Close panel',
    /** Untitled drawer/sheet fallback. */
    details: 'Details',
    /** Tabs strip fallback when the caller passes no accessible name. */
    sections: 'Sections',
  },
  nav: {
    /** Accessible name of the sidebar/drawer `<nav>` landmark. */
    main: 'Main',
    dashboard: 'Dashboard',
    /** Phone bottom-nav destination for `/` (EPIC K.2, decision D2). */
    overview: 'Overview',
    portfolios: 'Portfolios',
    assets: 'Assets',
    /** Bottom-nav item that opens the off-canvas "More" sheet (D2). */
    more: 'More',
    /** Accessible name of the fixed phone bottom navigation landmark. */
    bottomNav: 'Primary navigation',
    /**
     * Price-sync health page (decision D7). Referenced once, from the
     * `adminItems` config in `SidebarNav.svelte`, so the whole entry —
     * label included — can be relocated to an Administration menu later.
     */
    dataSync: 'Data & Sync',
    /** Admin-area entries (#57 Phase A): rendered only for admin accounts. */
    users: 'Users',
    serverSettings: 'Server settings',
    /** Server-wide database backup entry (#57 Phase D). */
    serverBackup: 'Server backup',
    settings: 'Settings',
    /** Sidebar section headers (visible only when the sidebar is expanded). */
    sectionAdmin: 'Admin',
    sectionSettings: 'Settings',
    skipToContent: 'Skip to content',
  },
  header: {
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',
  },
  fab: {
    /** Accessible name of the phone-only quick-actions floating button. */
    open: 'Open quick actions',
  },
  quickActions: {
    /** Title of the sheet opened by the Fab (decision D2). */
    title: 'Quick actions',
    addTransaction: 'Add transaction',
    addTransactionHint: 'Record a buy, sell or dividend',
    addAsset: 'Add asset',
    addAssetHint: 'Search Yahoo and register it',
    refreshPrices: 'Refresh prices',
    refreshPricesHint: 'Fetch the latest quotes now',
    /** Reserved slot until EPIC J.1 ships: rendered disabled. */
    enterPrice: 'Enter price',
    comingSoon: 'Coming soon',
    /** Fab refresh feedback (toasts). */
    refreshSuccess: 'Prices updated',
    refreshError: 'Price refresh failed',
    refreshPartial: 'Some price updates failed (Yahoo)',
  },
  user: {
    /** Compact icon-only trigger (rail / mobile header). */
    accountMenu: 'Account menu',
    signOut: 'Sign out',
    /** Fallback shown when the account has no name/email. */
    fallbackName: 'User',
  },
  /**
   * Login / register screen (single page, mode toggle). The "Peculium"
   * wordmark is a proper noun and stays as-is; everything else — mode
   * labels, headings, field labels/hints, validation, toasts — lives here.
   */
  login: {
    tagline: 'Your wealth, self-hosted',
    /** SegmentedControl mode options, reused verbatim by the submit CTA. */
    signIn: 'Sign in',
    register: 'Register',
    /** Subtitle switching with the mode, under the brand block. */
    createAccount: 'Create an account',
    signInToAccount: 'Sign in to your account',
    /** Accessible name of the mode SegmentedControl. */
    authMode: 'Authentication mode',
    /** Field labels. */
    name: 'Name',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm password',
    /** Register-mode hint under the password field. */
    passwordHint: 'At least 8 characters',
    /** Inline validation messages. */
    emailRequired: 'Email is required',
    emailInvalid: 'Enter a valid email address',
    passwordRequired: 'Password is required',
    passwordTooShort: 'Password must be at least 8 characters',
    passwordMismatch: 'Passwords do not match',
    nameRequired: 'Name is required',
    /** Success toast of the register flow (then the form switches to Sign in). */
    registered: 'Registered! You can now log in.',
    /** Register toast when the account needs approval (auto-approve off, #57). */
    registeredPending:
      'Registered! An administrator must approve your account before you can sign in.',
    /** Sign-in refused on a non-active account (backend 403, #57 Phase A). */
    accountPending:
      'Your account is waiting for approval. An administrator needs to approve it before you can sign in.',
    accountDisabled: 'Your account has been disabled. Contact an administrator to restore access.',
  },
  theme: {
    /** Field label on Preferences and group name of the header popup. */
    group: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    /** Trigger aria-labels; `{theme}`/`{resolved}` carry a lower-cased label. */
    aria: 'Theme: {theme}',
    ariaSystem: 'Theme: {theme}, currently {resolved}',
  },
  settingsTabs: {
    /** Accessible name of the Settings section tab bar. */
    sections: 'Settings sections',
    profile: 'Profile',
    password: 'Password',
    preferences: 'Preferences',
    currencies: 'Currencies',
    /** Backup & restore section (issue #56). */
    backup: 'Backup & restore',
  },
  /**
   * Global command palette (EPIC K.5a, spec §8.1). Destination/action labels
   * reused from `nav.*`, `settingsTabs.*`, `quickActions.*`, `theme.*` and
   * `preferences.palette*` live there; this group only holds the palette's
   * own copy. `{query}` carries the raw typed text.
   */
  commandPalette: {
    /** Accessible name of the dialog. */
    title: 'Command palette',
    /** aria-label of the header search trigger. */
    trigger: 'Open command palette',
    /** Visible pill text (lg+) and aria-label of the search input. */
    inputLabel: 'Search',
    placeholder: 'Search pages, portfolios, assets…',
    sectionGoTo: 'Go to',
    sectionAssets: 'Assets',
    sectionActions: 'Actions',
    noResults: 'No results',
    yahooRow: 'Search Yahoo for “{query}”',
    searching: 'Searching Yahoo…',
    /** Action rows (the hints preview the target state of the toggles). */
    toggleTheme: 'Toggle theme',
    toggleCvd: 'Toggle color-blind palette',
    toggleSidebar: 'Toggle sidebar',
    /** Footer key hints, composed after a <kbd> glyph. */
    hintNavigate: 'to navigate',
    hintSelect: 'to select',
    hintClose: 'to close',
  },
  preferences: {
    title: 'Preferences',
    themeHint: 'Light, dark, or follow the device setting (System).',
    languageHint: 'Applied immediately and remembered on this device.',
    /** Gain/loss palette control (decision D6, EPIC K.5c): also the
     *  accessible name of the SegmentedControl tablist. The option labels
     *  stay short ("Green/Red" / "Blue/Orange") so the control cannot
     *  overflow its card at phone widths (EPIC K bug-fix); the command
     *  palette reuses them as the toggle's target-state hint, and
     *  `paletteHint` carries the full explanation. */
    colorGroup: 'Gain/loss colors',
    paletteClassic: 'Green/Red',
    paletteCvd: 'Blue/Orange',
    paletteHint: 'Swaps green/red for blue/orange in text and charts. Signs and ▲▼ arrows stay either way.',
  },
  /**
   * Settings → Profile card (the page title reuses `nav.settings`, the
   * card heading `settingsTabs.profile`, the Name label `chartView.colName`
   * and the save button `common.save`/`common.saving`).
   */
  profile: {
    email: 'Email',
    baseCurrency: 'Base currency',
    baseCurrencyHint: 'Used to consolidate values across portfolios on the dashboard.',
    updated: 'Profile updated',
    updateFailed: 'Update failed',
  },
  /** Settings → Password card (labels, inline validation and toasts). */
  password: {
    change: 'Change password',
    current: 'Current password',
    new: 'New password',
    confirm: 'Confirm new password',
    minLengthHint: 'At least 8 characters',
    currentRequired: 'Current password is required',
    tooShort: 'Password must be at least 8 characters',
    mismatch: 'Passwords do not match',
    currentIncorrect: 'Current password is incorrect',
    changed: 'Password changed',
    changeFailed: 'Change failed',
  },
  /**
   * Settings → Currencies card (the Code label reuses `common.colCode`,
   * Name/Actions `chartView.colName`/`common.colActions`, the loading line
   * and dialog chrome `common.*`). `{code}` carries the plain currency code.
   */
  currencies: {
    title: 'Managed currencies',
    select: 'Select a currency',
    namePlaceholder: 'Optional',
    allManaged: 'All listed currencies are already managed.',
    empty: 'No currencies found.',
    add: 'Add',
    adding: 'Adding…',
    added: 'Currency {code} added',
    conversionUnavailable: 'USD->{code} conversion not available; currency not manageable',
    alreadyPresent: 'Currency already present',
    addFailed: 'Failed to add currency',
    removed: 'Currency {code} removed',
    remove: 'Remove currency',
    removeNamed: 'Remove currency {code}',
    removeFailed: 'Failed to remove currency',
    inUse: 'Currency in use or protected',
    deleteTitle: 'Delete currency',
    deleteConfirm: 'Delete currency {code}?',
    loadFailed: 'Failed to load currencies',
  },
  /**
   * Settings → Backup & restore (issue #56): the download card, the restore
   * flow (file picker, add/replace modes, destructive confirmation, counts
   * summary) and their toasts. 400s from the restore endpoint map to
   * `invalidBundle`; raw server strings never reach the UI.
   */
  backup: {
    /** Download card. */
    downloadTitle: 'Download your data',
    downloadHint:
      'Exports every portfolio with its transactions, the referenced assets (metadata, exposure, manual prices) and the currencies in use as a single JSON file. Provider data (Yahoo prices, FX history) is excluded — it is refetched after a restore.',
    downloadAction: 'Download backup',
    downloaded: 'Backup downloaded',
    downloadFailed: 'Backup download failed',
    /** Restore card. */
    restoreTitle: 'Restore from a backup',
    restoreHint:
      'Pick a backup file created by this app. Assets are global: existing ones are reused, missing ones are recreated.',
    chooseFile: 'Choose backup file',
    chooseAnotherFile: 'Choose another file',
    restorePickHint: 'Select a backup JSON file to choose how it should be imported.',
    selectedFile: 'Selected file:',
    /** Import-strategy radios. */
    modeAdd: 'Add to current data',
    modeAddHint: 'Portfolios are imported as new ones; nothing you already have is touched.',
    modeReplace: 'Replace current data',
    modeReplaceHint:
      'Deletes your existing portfolios and their transactions first, then imports. Assets are never deleted.',
    restoreAction: 'Restore',
    done: 'Backup restored',
    restoreFailed: 'Restore failed',
    invalidFile: 'That file is not a valid JSON document.',
    invalidBundle: 'The file is not a supported backup bundle (check its format or version).',
    /** Inline counts summary after a successful restore. */
    resultTitle: 'Import result',
    resultPortfolios: 'Portfolios created',
    resultTransactions: 'Transactions created',
    resultAssetsCreated: 'Assets created',
    resultAssetsReused: 'Assets reused',
    /** Replace-mode confirmation dialog. */
    confirmTitle: 'Replace current data?',
    confirmMessage:
      'This deletes your existing portfolios and their transactions before importing the backup. This cannot be undone.',
  },
  /**
   * Allocation surfaces (EPIC K bug-fix, progressive D1 sweep): the wealth
   * "Overall allocation" card on the dashboard, the portfolio Allocation
   * tab and its Overview digest — panel headings, isolated error states and
   * the coverage notes of the two universes (`{pct}` carries one decimal).
   */
  allocation: {
    title: 'Overall allocation',
    unavailable: 'Allocation unavailable',
    classUnavailable: 'Class allocation unavailable',
    sectorUnavailable: 'Sector allocation unavailable',
    geoUnavailable: 'Geographic allocation unavailable',
    assetClasses: 'Asset classes',
    sectorsEquity: 'Sectors (equity only)',
    regions: 'Regions',
    countries: 'Countries',
    /** Geography-universe coverage note: equity plus fixed income carrying
     * an issuer country (EPIC J.4). Shown when holdings were excluded. */
    geoUniverse: 'Geographic universe: {pct}% of the portfolio',
    /** Equity-universe coverage note, sector panels only. */
    equityUniverse: 'Equity universe: {pct}% of the portfolio',
    /** Dashboard donut: wealth value split per portfolio. */
    byPortfolio: 'Allocation by portfolio',
    mixedCurrencies:
      'Portfolios use different currencies: values are not comparable, shares are indicative.',
  },
  /**
   * Allocation drill-down (EPIC K.5, spec §6.5): the drawer/sheet opened by
   * clicking an allocation slice or bar, listing the contributing assets of
   * that bucket. The visible title is the bucket's friendly label passed in
   * by the calling chart; the Value/Weight headers reuse `chartView.colValue`
   * /`chartView.colWeight` and the ✕ accessible name reuses `common.close`.
   */
  drill: {
    /** Sr-only `<caption>` of the contributing-assets table ({name} = bucket label). */
    caption: '{name} — contributing assets',
    /** Muted subtitle above the table; `{count}` = number of rows. */
    contributingAssets: '{count} contributing assets',
    colAsset: 'Asset',
    /** The asset's amount inside the bucket (value × exposure weight). */
    colContribution: 'Contribution',
    /** Contribution ÷ bucket total: the asset's share of the slice. */
    colShare: 'Share of slice',
    empty: 'No assets in this slice',
    error: 'Could not load the assets of this slice',
    retry: 'Retry',
  },
  /**
   * Asset Exposure tab and its edit modals (EPIC K bug-fix): card headings,
   * panel titles, the edit buttons and the out-of-universe banners (the
   * fixed-income variant tells where the issuer-country geography lives).
   */
  exposure: {
    geoTitle: 'Geographic distribution',
    sectorTitle: 'Sector distribution',
    countries: 'Countries',
    regions: 'Regions',
    sectors: 'Sectors',
    noCountries: 'No countries added',
    noCountriesHint: 'Add a country below, or use a JustETF / Morningstar prefill',
    modify: 'Edit',
    editGeo: 'Edit geographic distribution',
    editSectors: 'Edit sector distribution',
    /** Banner replacing the cards for assets outside the equity universe. */
    universeTitle: 'Geographic and sector distribution',
    universeHint:
      'This distribution only applies to equity assets (stocks and equity-class ETFs/funds).',
    universeClassHint: "Set the 'Stocks' or 'Real estate' class in Characteristics to enable it.",
    /** Fixed-income variant: their geography feeds the allocation through
     * the issuer country (EPIC J.4), not through these editors. */
    universeIssuerHint:
      'Bonds, certificates and cash take part in the geographic allocation through the issuer country set in the Data tab; leave it empty and they stay out. These editors only apply to equity assets.',
    /** Note on the read-only fixed-income geographic card: its single country
     *  comes from the issuer country, edited in the Data tab. */
    issuerDerivedNote:
      'Derived from the issuer country set in the Data tab — edit it there.',
    /** Note on the read-only stock geographic card: its single country comes
     *  from the asset country, edited in the Data tab and filled by Yahoo. */
    stockDerivedNote:
      'Derived from the country set in the Data tab and updated from Yahoo — edit it there.',
    /** Stock without a country: the derived geography is unavailable until
     *  the Data-tab country is set; sectors stay editable regardless. */
    stockCountryHint:
      'The geographic distribution is derived from the asset country: set it in the Data tab (the Yahoo refresh fills it) to enable it. Sectors stay editable below.',
    /** Edit-modal chrome: column headers, row accessible names and the add
     *  control (the Save footer reuses `common.save`/`common.saving`/
     *  `common.colTotal`). */
    colCountry: 'Country',
    colWeightPct: 'Weight %',
    geoArea: 'Geographic area',
    gicsSector: 'GICS sector',
    weightAria: 'Weight of {name}',
    removeAria: 'Remove {name}',
    addCountryAria: 'Country to add',
    add: 'Add',
    /** Provider prefill buttons: short tooltips plus row-specific aria. */
    prefillJustEtf: 'Prefill from JustETF',
    prefillYahoo: 'Prefill from Yahoo',
    prefillMorningstar: 'Prefill from Morningstar',
    prefillCountriesJustEtf: 'Prefill countries from JustETF',
    prefillCountriesMorningstar: 'Prefill countries from Morningstar',
    prefillRegionsMorningstar: 'Prefill regions from Morningstar',
    prefillSectorsJustEtf: 'Prefill sectors from JustETF',
    prefillSectorsYahoo: 'Prefill sectors from Yahoo',
    prefillSectorsMorningstar: 'Prefill sectors from Morningstar',
    deriveTitle: 'Compute from countries',
    deriveAria: 'Compute regions from countries',
    /** Weight-sum validation messages of the modal footers ({pct} carries
     *  the already-formatted two-decimal sum). */
    overSum: 'The sum exceeds 100% — currently {pct}%. Lower the weights to save.',
    over100Title: 'The weights sum to over 100%: lower them to be able to save',
    residualCountries: 'Unallocated residual: {pct}%.',
    residualRegions: 'Unclassified residual: {pct}% — excluded from the chart.',
  },
  /**
   * Provenance badges (EPIC K bug-fix): the pill label, the tooltip/aria
   * explanation and the date joiner (`{date}` is the raw YYYY-MM-DD stamp).
   * One flat key per provenance id (`manualLabel`/`manualDesc`, …) because
   * the dictionary runtime supports exactly two nesting levels.
   */
  provenance: {
    updatedTo: 'updated {date}',
    manualLabel: 'manual',
    manualDesc: 'Data edited manually',
    justetfLabel: 'from JustETF',
    justetfDesc: 'Country list imported from JustETF, not edited manually',
    morningstarLabel: 'from Morningstar',
    morningstarDesc: 'Data imported from Morningstar, not edited manually',
    morningstarRegionsLabel: 'from Morningstar (official regions)',
    morningstarRegionsDesc: 'Official regions imported from Morningstar, not edited manually',
    yahooLabel: 'from Yahoo',
    yahooDesc: 'Sectors imported from Yahoo, not edited manually',
    derivedLabel: 'derived from countries',
    derivedDesc: 'Regions derived from the country weights',
    derivedEtfLabel: 'from JustETF via countries',
    derivedEtfDesc: 'Regions derived from the countries imported from JustETF',
    issuerCountryLabel: 'from issuer country',
    issuerCountryDesc: 'Country exposure derived from the fixed-income issuer country',
  },
  /**
   * Wealth Overview hero zone (EPIC K.3a, redesign spec §6.1 zone A). The
   * `Investments` roll-up heading lives in `investments.title` and the
   * Performance card copy in `performance.*`.
   */
  hero: {
    netValue: 'Net value',
    allTime: 'all-time',
    /** Headline of the value-vs-invested chart next to the hero number. */
    valueVsInvested: 'Value vs invested',
    /** Progressive disclosure wrapping the Active/Closed table. */
    breakdown: 'Breakdown',
    realized: 'Realized',
    dividends: 'Dividends',
    invested: 'Invested',
  },
  /**
   * Performance card (shared by the dashboard wealth view and the portfolio
   * detail Overview): the card heading and its Monthly/Annual granularity
   * toggle.
   */
  performance: {
    title: 'Performance',
    granularity: 'Performance granularity',
    monthly: 'Monthly',
    annual: 'Annual',
  },
  /**
   * Dashboard zone copy: card headings not owned by another group, the
   * compact closed line on the portfolio cards and the consolidated
   * "Invested assets" table (EPIC I.5) with its headers and no-price badge.
   */
  dashboard: {
    closedPrefix: 'Closed:',
    investedAssets: 'Invested assets',
    noInvestedAssets: 'No invested assets yet',
    noInvestedAssetsHint: 'Open positions will appear here once you record transactions in your portfolios.',
    colAsset: 'Asset',
    colGainLoss: 'Gain/Loss',
    colPnlPct: 'P/L %',
    noPrice: 'no price',
    noPriceHint: 'No price data: value is carried at cost, so its P/L is 0',
  },
  /**
   * "Investments" roll-up card (Active/Closed breakdown): shared by the
   * dashboard hero disclosure and the portfolio detail Overview.
   */
  investments: {
    title: 'Investments',
    group: 'Group',
    invested: 'Invested',
    valueProceeds: 'Value / Proceeds',
    gainLoss: 'Gain/Loss',
    pct: '%',
    dividends: 'Dividends',
    active: 'Active',
    closed: 'Closed',
  },
  /** Period chips on the hero chart (decision D10: bucket-driven ranges). */
  period: {
    oneYear: '1Y',
    threeYears: '3Y',
    all: 'ALL',
    group: 'Chart period',
  },
  /**
   * Data-quality strip chips (spec §6.1/§8.5). Each chip is a link to the
   * fixing surface, so labels name the problem, not the destination.
   */
  quality: {
    fxMissing: '{amount} excluded — missing FX ({count} holdings)',
    refreshPartial: 'Some prices not updated',
    refreshFailed: 'Price refresh failed — values may be stale',
  },
  /** Freshness stamp near the hero (spec §8.5), from the session refresh. */
  freshness: {
    asOf: 'Prices as of {time}',
    refreshing: 'Refreshing prices…',
    /** Plain-text tooltip on the completed stamp. */
    hint: 'Consolidated values use these prices',
    partialHint: 'Prices as of {time} — some updates failed or were rate-limited',
  },
  /**
   * Admin Data & Sync page (`/admin/health`, nav entry `nav.dataSync`): the
   * activity feed of sync jobs and external API calls. The event `type` and the
   * `message` are rendered verbatim; job types and statuses go through the
   * shared maps of `domain/job-status`, falling back to the raw value for
   * unknown entries. `N/A` and the `ms` duration unit are kept as technical
   * terms.
   */
  health: {
    title: 'Data & Sync',
    subtitle: 'Sync jobs and external API activity',
    period24h: '24h',
    period7d: '7 days',
    periodAll: 'All',
    /** Accessible name of the period SegmentedControl (scopes tiles + feed). */
    periodAria: 'Health period',
    refreshing: 'Refreshing…',
    refresh: 'Refresh Now',
    noData: 'No health data available.',
    noProviderCalls: 'No provider calls in this window: the tiles count external calls only. Jobs that ran are listed below.',
    /** Metric cards. */
    successRate: 'Success Rate',
    totalSuccesses: 'Total Successes',
    totalFailures: 'Total Failures',
    rateLimited: 'Rate Limited',
    /** Activity table (heading and table aria-label; the Type/Target/Status
     *  headers reuse `common.colType`, `jobs.colTarget` and
     *  `positions.colStatus`, the rest are the `col*` keys below). */
    activity: 'Activity',
    colTimestamp: 'Timestamp',
    colMessage: 'Message',
    colDuration: 'Duration',
    /** Status-badge labels for the known backend values. */
    statusSuccess: 'Success',
    statusRateLimited: 'Rate limited',
    statusFailure: 'Failure',
    statusRunning: 'Running',
    statusPartial: 'Partial',
    loadFailed: 'Failed to fetch health data',
    /** Destructive admin action (issue #206): header button label, confirm
     *  dialog (`{total}` is the current activity `items_total`) and result
     *  toasts. Clears both health events and sync jobs. */
    clearEvents: 'Clear activity',
    clearEventsTitle: 'Clear all sync activity?',
    clearEventsConfirm: 'This deletes ALL {total} health events and every sync job. This cannot be undone.',
    clearEventsDone: '{count} events deleted',
    clearEventsFailed: 'Failed to clear activity',
    /** "All" option of the server-side Type/Status activity filters. */
    filterAll: 'All',
  },
  /**
   * Job vocabulary shared by the `/admin/health` activity table, its filters
   * and the job detail panel (issue #226). Unknown `type`/`target_type` values
   * fall back to the raw backend string; the `error` text is technical output
   * shown verbatim.
   */
  jobs: {
    /** Header pill shown only while the 3s auto-refresh is live. */
    live: 'Auto-refresh',
    /** Activity-table Target header (Type/Status reuse `common.colType` /
     *  `positions.colStatus`). */
    colTarget: 'Target',
    /** Progress text of a running job (the detail panel's `aria-hidden` bar
     *  mirrors it for sighted users). */
    progressOf: '{processed} of {total}',
    /** Badge labels for the queue lifecycle. */
    statusQueued: 'Queued',
    statusRunning: 'Running',
    statusDone: 'Done',
    statusFailed: 'Failed',
    statusPartial: 'Partial',
    /** Job-type labels for the known backend values. */
    typePriceRefresh: 'Price refresh',
    typeHistoryBackfill: 'History backfill',
    typeAssetSync: 'Asset sync',
    typeMetaBackfill: 'Metadata backfill',
    typeSplitsFetch: 'Splits fetch',
    /** Target-type labels. */
    targetAsset: 'Asset',
    targetPortfolio: 'Portfolio',
    targetGlobal: 'Global',
    /** Accessible name of the job-type link that opens the detail panel
     *  (#226); the visible text is the localized job type itself. */
    viewDetailNamed: 'Open the {type} job details',
    /** Job detail panel: heading above the event list and empty-state title. */
    detailEvents: '{count} events',
    noEventsYet: 'No events for this job yet',
  },
  /**
   * Admin area (issue #57 Phase A): the shared gate state, the Users page
   * (role/status badges, row actions, dialogs and toasts) and the server
   * settings page. Badge labels localize the raw backend enums; unexpected
   * values fall back to the raw string at the call site.
   */
  admin: {
    /** Forbidden empty state on every gated `/admin/*` route. */
    forbiddenTitle: 'Admins only',
    forbiddenHint: 'You do not have access to this area.',
    /** Users page (title reuses `nav.users`, headers `login.email`,
     *  `chartView.colName`, `positions.colStatus`, `common.colActions`). */
    usersSubtitle: 'Approve registrations, manage roles and reset passwords.',
    colRole: 'Role',
    colCreated: 'Created',
    /** Role badge/select labels (`owner` is legacy: shown, never assignable). */
    roleOwner: 'Owner',
    roleAdmin: 'Admin',
    roleEditor: 'Editor',
    roleViewer: 'Viewer',
    /** Status badge labels. */
    statusActive: 'Active',
    statusPending: 'Pending',
    statusDisabled: 'Disabled',
    /** Row-action tooltips; the `*Named` keys are the accessible names. */
    approve: 'Approve',
    disable: 'Disable',
    enable: 'Re-enable',
    resetPassword: 'Reset password',
    approveNamed: 'Approve {email}',
    disableNamed: 'Disable {email}',
    enableNamed: 'Re-enable {email}',
    resetNamed: 'Reset password for {email}',
    roleNamed: 'Role for {email}',
    /** Footnote under the table explaining the legacy role. */
    ownerNote: 'The legacy Owner role behaves like Admin and cannot be assigned to new accounts.',
    /** Row-action outcome toasts. */
    approved: 'User approved',
    userEnabled: 'User enabled',
    userDisabled: 'User disabled',
    roleUpdated: 'Role updated',
    passwordReset: 'Password reset',
    /** Failure fallbacks and mapped API errors (409/404). */
    loadFailed: 'Failed to load users',
    loadFailedHint: 'Check the connection and try again.',
    empty: 'No users found.',
    updateFailed: 'Update failed',
    resetFailed: 'Password reset failed',
    lastAdmin: 'The server must keep at least one active admin.',
    userNotFound: 'User not found.',
    /** Disable confirmation dialog. */
    disableTitle: 'Disable user',
    disableConfirm: 'Disable {email}? They will not be able to sign in until re-enabled.',
    /** Password-reset dialog (field label/hint reuse `password.*`). */
    resetTitle: 'Reset password for {email}',
    resetHint: "Sets a new password for this account; the user should change it after signing in.",
    /** Server settings page (title reuses `nav.serverSettings`). */
    settingsSubtitle: 'Server-wide preferences, applied immediately.',
    autoApprove: 'Auto-approve new registrations',
    autoApproveHint:
      'When on, new accounts can sign in immediately. When off, an admin must approve them from the Users page.',
    lastUpdated: 'Last updated {time}',
    settingSaved: 'Setting saved',
    settingSaveFailed: 'Could not save the setting',
    settingsLoadFailed: 'Failed to load server settings',
    /**
     * Server backup page (#57 Phase D; title reuses `nav.serverBackup`).
     * The restore is server-wide and destructive — typed confirmation gates
     * it and the re-login warning is part of the success result. Failure
     * toasts surface the backend message on purpose (a failed restore must
     * be readable, not hunted in server logs); this key is only the
     * no-message fallback.
     */
    dbSubtitle: 'Full-database backup and restore for this server.',
    dbDownloadTitle: 'Download a full dump',
    dbDownloadHint:
      'Streams the entire server database — every user, portfolio, asset and setting — as a custom-format PostgreSQL archive. Keep the file safe: it contains all accounts on this instance.',
    dbDownloadAction: 'Download database dump',
    dbDownloaded: 'Database dump downloaded',
    dbDownloadFailed: 'Database dump failed',
    dbRestoreTitle: 'Restore from a dump',
    dbRestoreDanger:
      'Destructive: this replaces every account and every piece of data on this server, and your session may end in the process.',
    dbRestoreHint:
      'Replaces the entire database with the uploaded archive (custom format, produced by the download above). Every table is rewritten — users included.',
    dbChooseFile: 'Choose dump file',
    dbChooseAnotherFile: 'Choose another file',
    dbRestorePickHint: 'Select a .dump archive created by this page to restore it.',
    dbRestoreAction: 'Restore database',
    /** Type-to-confirm dialog of the destructive restore. */
    dbConfirmTitle: 'Replace the whole database?',
    dbConfirmWarning:
      'This rewrites every table from the archive — users included. Current sessions and tokens may stop working and you will likely need to log in again. There is no undo: this replaces the server-wide database, not just your account.',
    dbConfirmTypeLabel: 'Type {phrase} to confirm',
    dbConfirmPhrase: 'REPLACE',
    dbRestored: 'Database restored',
    dbDumpSize: 'Restored {bytes} from the archive.',
    dbReloginNotice:
      'The users table was part of the archive: log in again so your session matches the restored data.',
    dbRestoreFailed: 'Database restore failed',
    /** Shown while a dump or restore is in flight (server-wide, slow-safe). */
    dbLongOperation: 'Server-wide operation: large databases can take a while — keep this page open.',
  },
  /** First-run checklist replacing the empty-wealth EmptyState (D8). */
  checklist: {
    title: 'Set up your wealth',
    intro: 'Three steps to start tracking your investments.',
    stepPortfolio: 'Create a portfolio',
    stepPortfolioHint: 'Group investments by goal or account.',
    stepAsset: 'Add an asset',
    stepAssetHint: 'Search Yahoo and register what you own.',
    stepTransaction: 'Record a transaction',
    stepTransactionHint: 'Open a portfolio and log a buy.',
    done: 'Done',
    current: 'Current step',
    pending: 'Not started',
  },
  /** Wealth ⇄ portfolio scope switcher in the Overview header (D3). */
  scope: {
    label: 'Scope',
    all: 'All portfolios (Wealth)',
  },
  /**
   * Portfolio-card sparklines on the wealth Overview (EPIC K.3b, spec §6.1
   * zone C). The shape is supplementary (the card already carries value and
   * P/L), so these are accessible names, not visible copy.
   */
  sparkline: {
    /** Generic fallback when the caller has no better label. */
    trend: 'Value trend',
    /** Per-card aria-label with the portfolio name interpolated. */
    valueTrend: '{name} value trend',
  },
  /**
   * "View as table" chart toggle (EPIC K.5b, redesign spec §9.1): labels
   * and accessible names of the shared `ui/ChartTableToggle`, the sr-only
   * `<caption>` template of the table views and their column headers.
   * `{name}` carries the chart's own heading when it has one.
   */
  chartView: {
    chart: 'Chart',
    table: 'Table',
    /** Tablist accessible name (with/without the interpolated chart title). */
    aria: 'Chart data view',
    ariaNamed: 'Chart data view — {name}',
    /** Screen-reader caption of the table view. */
    caption: '{name} — chart data',
    captionGeneric: 'Chart data',
    /** Column headers shared by the table views (also interpolated into the
     *  ECharts tooltips as the `Value:`/`Weight:` labels, EPIC K bug-fix). */
    colName: 'Name',
    colValue: 'Value',
    colWeight: 'Weight',
    colPeriod: 'Period',
    colReturn: 'Return',
    colCumulative: 'Cumulative TWR',
    colInvested: 'Invested',
    /** Accessible names for the bucket charts, which carry no own heading. */
    namePerformance: 'Performance',
    nameCapital: 'Invested vs value',
    /** Fallback titles of the allocation/exposure donut wrappers when the
     *  caller passes no `title` (series name, toggle and caption). */
    nameAllocation: 'Allocation',
    nameDistribution: 'Distribution',
    /** Empty states of the allocation/exposure chart wrappers. */
    noData: 'No data',
    noDistribution: 'No distribution',
    noClassAllocation: 'No class allocation',
    noAllocation: 'No allocation',
    /** Fallback series names (legend/tooltip identity) when the wrapper has
     *  no own heading to reuse. */
    seriesExposure: 'Exposure',
    seriesClassAllocation: 'Class allocation',
    /** Collapse control of long bar lists (e.g. countries): expands in place
     *  instead of opening an inner scroll viewport. */
    showAll: 'Show all ({count})',
    showLess: 'Show less',
    /** Series names (legend/tooltip identity) of the position, capital and
     *  performance charts; `Invested`/`Value`/`Realized`/`Gain/Loss` reuse
     *  `hero.*`/`chartView.colValue`/`dashboard.colGainLoss` at the call site. */
    seriesCostBasis: 'Cost basis',
    seriesMarketValue: 'Market value',
    seriesCumulative: 'Cumulative',
    /** Price-chart close-series name (kept lower-case, as plotted). */
    seriesClose: 'close',
    /** Stock-split marker label ({ratio} like "2/1"). */
    splitRatio: 'Split {ratio}',
    /** Empty state of the asset price chart. */
    noPriceData: 'No price data available',
  },
  /**
   * Portfolio-detail shell (EPIC K.4a, spec §6.2): sticky-header chrome and
   * the four tier-2 tabs, plus the shell's load/export toast fallbacks.
   */
  portfolio: {
    /** Accessible name of the portfolio tab bar. */
    tabsLabel: 'Portfolio sections',
    tabOverview: 'Overview',
    tabPositions: 'Positions',
    tabActivity: 'Activity',
    tabAllocation: 'Allocation',
    /** Back link in the sticky header, to the portfolios list. */
    back: 'All portfolios',
    addTransaction: 'Add transaction',
    /** Accessible name of the `⋯` actions menu in the sticky header. */
    actionsMenu: 'Portfolio actions',
    export: 'Export',
    import: 'Import',
    delete: 'Delete portfolio',
    deleteConfirm: 'Delete this portfolio? All its transactions will be lost.',
    deleted: 'Portfolio deleted',
    /** Overview allocation digest → link to the Allocation tab. */
    viewAllocation: 'View full allocation',
    /** Overview capital-history card heading (below the percentage chart). */
    performanceHistory: 'Performance history',
    /** Aggregate-series option of that card's asset selector. */
    seriesPortfolio: 'Portfolio',
    /** Portfolios list page and its create dialog (the page title reuses
     *  `nav.portfolios`, the Import trigger `portfolio.import`). */
    new: 'New Portfolio',
    createTitle: 'Create Portfolio',
    namePlaceholder: 'Portfolio name',
    descriptionLabel: 'Description',
    /** Accessible name of the card link opening a portfolio. */
    openNamed: 'Open {name}',
    emptyTitle: 'No portfolios yet',
    emptyHint: 'Create one to get started',
    /** Short list-page delete-dialog question (the detail tab carries the
     *  fuller `portfolio.deleteConfirm`). */
    deleteQuestion: 'Delete this portfolio?',
    loadFailed: 'Failed to load portfolios',
    created: 'Portfolio created',
    createFailed: 'Failed to create portfolio',
    /** Import dialog (labels reuse `chartView.colName`, `asset.factCurrency`,
     *  `activity.transactions` and `common.delete/cancel`). */
    importTitle: 'Import portfolio',
    importHint: 'Choose a Peculium portfolio export (.json) to import.',
    chooseFile: 'Choose file',
    changeFile: 'Change file',
    dateRange: 'Date range',
    importModeNew: 'Create as new portfolio',
    importModeOverwrite: 'Overwrite existing portfolio',
    importTarget: 'Target portfolio',
    importTargetPlaceholder: 'Select portfolio to overwrite',
    importInvalidFile: 'Invalid file: export format not recognized',
    importReadFailed: 'Could not read the file',
    imported: 'Portfolio imported',
    importFailed: 'Import failed',
    /** Heading fallback while the portfolio record is still loading. */
    fallbackName: 'Portfolio',
    /** Toast fallbacks of the shell's loads and the export action. */
    detailLoadFailed: 'Failed to load portfolio',
    historyLoadFailed: 'Failed to load history',
    refreshFailed: 'Failed to refresh portfolio',
    exportFailed: 'Export failed',
  },
  /**
   * Portfolio Positions tab: the card heading (also the accessible name of
   * the positions table), the empty line and the columns not covered by
   * `common.col*`, plus the closed-position badge.
   */
  positions: {
    title: 'Positions',
    noPositions: 'No positions',
    colTicker: 'Ticker',
    colCost: 'Cost',
    colRealized: 'Realized',
    colUnrealized: 'Unrealized',
    colRoi: 'ROI',
    colStatus: 'Status',
    closed: 'Closed',
  },
  /**
   * Portfolio Activity tab (EPIC K.4c, spec §6.2/§8.2): the "Transactions"
   * card heading (also the accessible name of the transactions table), the
   * row edit button and the filter row — type chips, asset picker and date
   * range, persisted in the tab's URL query.
   */
  activity: {
    /** Accessible name of the transaction-type chip radiogroup. */
    typeGroup: 'Filter by transaction type',
    typeAll: 'All',
    typeBuy: 'Buy',
    typeSell: 'Sell',
    typeDividend: 'Dividend',
    typeSplit: 'Split',
    typeFee: 'Fee',
    /** Visible inline label of the asset picker. */
    asset: 'Asset',
    assetAll: 'All assets',
    /** Placeholder row for a deep-linked asset outside this portfolio. */
    assetUnknown: 'Asset (not in this portfolio)',
    /** Visible inline labels of the inclusive date-range inputs. */
    from: 'From',
    to: 'To',
    clearFilters: 'Clear filters',
    /** Filtered-empty state (the row exists but matches no filter). */
    emptyFiltered: 'No transactions match these filters',
    emptyFilteredHint: 'Try widening the date range or clearing a filter.',
    /** Activity card heading (also the transactions table's accessible name). */
    transactions: 'Transactions',
    /** Accessible name of the row edit button in the transactions table. */
    editTransaction: 'Edit transaction',
    /** Toast fallback of the shell's transactions-window fetch. */
    loadFailed: 'Failed to load transactions',
  },
  /**
   * Transaction form + delete feedback (EPIC K.4c): titles are shared by
   * the `ui/Modal` (≥ `sm`) and the `ui/Sheet` (phone) containers; the
   * delete strings drive the undo-based flow (decision D11). The form's
   * inner field labels, placeholders and validation messages live here too;
   * the shared ones come from `common.*` and `activity.*`.
   */
  tx: {
    titleNew: 'New Transaction',
    titleEdit: 'Edit Transaction',
    deleted: 'Transaction deleted',
    /** Undo action inside the delete toast (5 s window). */
    undo: 'Undo',
    undoFailed: 'The transaction could not be restored',
    /** Success toasts of the add/edit flow. */
    added: 'Transaction added',
    updated: 'Transaction updated',
    /** Form labels and placeholders not covered by `common.col*` (the type
     *  options reuse `activity.typeBuy/typeSell/typeDividend`). */
    amount: 'Amount',
    quantity: 'Quantity',
    fees: 'Fees',
    notes: 'Notes',
    /** Inline validation messages. */
    selectAsset: 'Select an asset',
    dateRequired: 'Date is required',
    amountRequired: 'Amount must be greater than 0',
    quantityRequired: 'Quantity must be greater than 0',
    priceRequired: 'Price must be 0 or greater',
    /** Bonds & co. quoted per 100 of nominal: label of the price field and
     *  the rule shown under quantity/price in the form. */
    pricePer100: 'Price (per 100 of nominal)',
    per100Hint: 'Quantity = nominal · price per 100 of nominal',
  },
  /**
   * Asset-detail shell (EPIC K.4b, spec §6.3): sticky-header chrome, the
   * three tier-2 tabs, the "Where held" Overview block, the danger-zone
   * and reserved-section labels, plus the shell's action toasts.
   */
  asset: {
    /** Accessible name of the asset tab bar. */
    tabsLabel: 'Asset sections',
    tabOverview: 'Overview',
    tabExposure: 'Exposure',
    tabData: 'Data',
    /** Back link in the sticky header, to the assets library list. */
    back: 'Assets',
    refreshMeta: 'Update from Yahoo',
    backfillHistory: 'Backfill full history',
    /** Price-history data-completeness states (#193). */
    dataSyncing: 'Downloading price history…',
    dataMissing: 'No price history yet',
    dataPartial: 'History not fully downloaded',
    delete: 'Delete asset',
    deleteConfirm: 'Delete {ticker}? This cannot be undone.',
    deleted: 'Asset deleted',
    /** Muted last-close date under the quote chips: `{date}` is locale-formatted. */
    dataAsOf: 'Data as of {date}',
    /** Compact quote-delta chips (1D/1W/1M/1Y/YTD). */
    chip1d: '1D',
    chip1w: '1W',
    chip1m: '1M',
    chip1y: '1Y',
    chipYtd: 'YTD',
    /** Overview "Where held" block (spec §4.2 decision 5). */
    whereHeld: 'Where held',
    whereHeldEmpty: 'Not held in any portfolio',
    whereHeldUnavailable: 'Holding portfolios are unavailable right now',
    noOpenPositions: 'No open positions',
    closedPositions: 'Closed positions',
    closedStatus: 'Status',
    closedBadge: 'Closed',
    heldRealized: 'Realized gain/loss',
    heldPortfolio: 'Portfolio',
    heldQty: 'Qty',
    heldCost: 'Cost',
    heldValue: 'Value',
    heldGl: 'Gain/Loss',
    /** Overview read-only identity grid. */
    quickFacts: 'Quick facts',
    factIsin: 'ISIN',
    /** Create-modal label/hint for the fixed-income code field. */
    factCode: 'Code',
    codeHint: 'Use the ISIN when the instrument has no ticker.',
    createManualHint: 'Enter the instrument details by hand; the code can be its ISIN.',
    /** Create-modal description before the type is picked and per chosen type. */
    chooseTypeHint: 'Choose the asset type: the form fields depend on it.',
    createHintEtf: 'Look up the ETF ticker to prefill the details.',
    createHintFund: 'Look up the fund by ticker or ISIN to prefill the details.',
    createHintCrypto: 'Look up the pair (e.g. BTC-USD) to prefill the details.',
    createHintCommodity: 'Look up the commodity ticker (e.g. GC=F) to prefill the details.',
    createHintCash: 'Enter the account details; rate and frequency are completed in the Data tab.',
    createHintCertificate: 'Enter the certificate details; strike, barrier and coupon identify it.',
    /** Header label next to a price quoted per nominal (bonds). */
    pricePerNominal: 'per 100 nominal',
    /** Overview empty state for a bond without manual prices. */
    bondNoPrice: 'No price recorded. Add a manual price in the Data tab.',
    factType: 'Type',
    factClass: 'Class',
    factCurrency: 'Currency',
    factExchange: 'Exchange',
    factPriceSource: 'Price source',
    /** Fixed-income metadata (EPIC J.2): the Data-tab fields shown for bonds,
     *  certificates and cash deposits, plus their quick facts. */
    factIssuer: 'Issuer',
    factIssuerCountry: 'Issuer country',
    factIssuerType: 'Issuer type',
    issuerTypeUnknown: 'Not specified',
    issuerTypeSovereign: 'Sovereign',
    issuerTypeCorporate: 'Corporate',
    issuerTypeSupranational: 'Supranational',
    issuerTypeAgency: 'Agency',
    issuerTypeMunicipal: 'Municipal',
    factMaturity: 'Maturity',
    notes: 'Notes',
    notesPlaceholder: 'Coupon steps, indexation index, clauses…',
    notesHint: 'Details on coupons, indexation, clauses or tax. Not used in automatic calculations.',
    attrCouponRate: 'Coupon (%)',
    attrRating: 'Rating',
    attrCertificateType: 'Certificate type',
    attrUnderlying: 'Underlying',
    attrStrike: 'Strike',
    attrBarrier: 'Barrier',
    attrDepositRate: 'Deposit rate (%)',
    attrDepositFrequency: 'Interest frequency',
    /** Options of the Data-tab price-source select (brand name kept). */
    priceSourceYahoo: 'Yahoo Finance',
    priceSourceManual: 'Manual price',
    priceSourceNone: 'No price',
    /** Empty option of the Data-tab country selects (asset and issuer). */
    countryNone: 'No country',
    /** Tooltip on an Assets-list exchange code that is not in the curated
     *  official MIC list (legacy or Yahoo label). */
    exchangeUnofficial: 'Code not in the list of official exchanges',
    /** Asset-type labels (identity chips, quick facts, Type selects). */
    typeStock: 'Stock',
    typeEtf: 'ETF',
    typeBond: 'Bond',
    typeMutualFund: 'Mutual fund',
    typeCrypto: 'Crypto',
    typeCommodity: 'Commodity',
    typeCash: 'Cash',
    typeCertificate: 'Certificate',
    /** Asset-class labels (identity chips, quick facts, Class selects,
     *  class-donut slice names and drill titles). */
    classEquity: 'Equities',
    classBond: 'Bonds',
    classCommodity: 'Commodities',
    classCurrency: 'Currencies',
    classCrypto: 'Crypto',
    classRealEstate: 'Real estate',
    classMixed: 'Mixed',
    classOther: 'Other',
    /** Data tab danger zone (same actions as the header `⋯` menu). */
    dangerZone: 'Danger zone',
    /** Data tab Manual prices section (EPIC J.1): form labels, column header,
     *  row actions, toasts and the client-side validation messages mirroring
     *  the backend 400s; the {date} placeholders carry the raw `YYYY-MM-DD`. */
    manualPrice: 'Manual price entry',
    manualPriceHint: 'Record dated prices by hand for assets without an automatic feed.',
    manualColVolume: 'Volume',
    /** Neutral badge marking a read-only row derived from a transaction. */
    manualSourceTransaction: 'From transaction',
    manualAdd: 'Add price',
    manualEditNamed: 'Edit the price of {date}',
    manualDelete: 'Delete price',
    manualDeleteNamed: 'Delete the price of {date}',
    manualDeleteConfirm: 'Delete the price of {date}?',
    manualEmpty: 'No manual prices yet',
    manualSaved: 'Price saved',
    manualDeleted: 'Price deleted',
    manualLoadFailed: 'Failed to load manual prices',
    manualDateRequired: 'Date is required',
    manualDateFuture: 'The date cannot be in the future',
    manualCloseInvalid: 'Close must be greater than 0',
    /** Per-100 assets (`quote_divisor` > 1): the value is a clean quote per
     *  100 of nominal, not a cash amount — form label, its hint, the column
     *  heading and the muted unit rendered after the number. */
    manualQuoteField: 'Quote (per 100 of nominal)',
    manualQuoteHint: 'Clean price per 100 of nominal: 100 = at par',
    manualColQuote: 'Quote',
    /** Subheading of the fixed-income fields in the Data tab's metadata form. */
    fixedIncome: 'Fixed income',
    /** Data tab "Advanced parameters" disclosure: the home of the special
     *  per-asset settings, shown for every asset type. The checkbox toggles
     *  the quote divisor between 100 (price quoted per 100 of nominal,
     *  typical for bonds) and 1; the effective divisor is shown read-only. */
    advancedParams: 'Advanced parameters',
    quotePer100: 'Price quoted per 100 of nominal',
    quoteDivisorEffective: 'Effective divisor: {value}',
    /** Assets list page and its delete flows (the page title, the table
     *  aria-label and the `⋯` back link all reuse `nav.assets`; headers reuse
     *  `positions.colTicker`, `chartView.colName`, `asset.factType`,
     *  `asset.factCurrency` and `common.colActions`). */
    add: 'Add Asset',
    newTitle: 'New Asset',
    lookupHint: 'Look up a ticker to prefill the details.',
    /** Asset pickers' built-in copy: the transaction combobox placeholder
     *  and empty text, the Yahoo lookup placeholder and empty text. */
    comboboxPlaceholder: 'Select asset',
    noAssetsFound: 'No assets found',
    tickerPlaceholder: 'Ticker (e.g. AAPL)',
    noResultsFound: 'No results found',
    colCountry: 'Country',
    /** Exchange column of the assets list. */
    colExchange: 'Exchange',
    /** Last-close column of the assets list (value with its date beneath). */
    colLastClose: 'Last close',
    /** Accessible name of the row trash button ({ticker} verbatim). */
    deleteNamed: 'Delete {ticker}',
    /** Short list-page delete-dialog question (the detail shell carries the
     *  fuller `asset.deleteConfirm`). */
    deleteQuestion: 'Delete {ticker}?',
    /** Data tab danger zone: shown beside the disabled delete button when
     *  the asset is used in transactions (the backend refuses with 409). */
    deleteInUseHint: 'Used in transactions: it cannot be deleted',
    loadFailed: 'Failed to load assets',
    created: 'Asset created',
    /** Overview price-history card heading. */
    priceHistory: 'Price history',
    /** Data tab characteristics form heading. */
    characteristics: 'Characteristics',
    /** Header quote-strip empty state and the non-Yahoo source warning
     *  ({source} carries the already-localised price-source label). */
    noPriceData: 'No price data',
    noAutoSync: '{source} — no automatic sync',
    /** Toasts of the shell actions the layout orchestrates (identity save,
     *  Yahoo meta refresh, backfill, modal prefills/saves); generic failures
     *  reuse `common.saveFailed`/`common.deleteFailed`. */
    detailLoadFailed: 'Failed to load asset',
    formRequiredFields: 'Ticker, Name and Currency are required',
    updated: 'Asset updated',
    metaRefreshed: 'Fields updated from Yahoo',
    metaRefreshFailed: 'Update failed',
    backfillDone: 'Price history updated',
    backfillFailed: 'Backfill failed',
    backfillPartial: 'Price history updated, but stock splits could not be fetched',
    countriesPrefilledJustEtf: 'Countries prefilled from JustETF',
    countriesSectorsPrefilledMorningstar: 'Countries and sectors prefilled from Morningstar',
    regionsPrefilledMorningstar: 'Regions prefilled from Morningstar',
    sectorsPrefilledJustEtf: 'Sector distribution prefilled from JustETF',
    sectorsPrefilledYahoo: 'Sector distribution prefilled from Yahoo',
    sectorsPrefilledMorningstar: 'Sector distribution prefilled from Morningstar',
    yahooNoResponse: 'Yahoo did not respond',
    prefillFailed: 'Prefill failed',
    downloadFailed: 'Download failed',
    noWeightedCountries: 'No countries with a weight: add countries first',
    regionsRecomputed: 'Regions recomputed from countries',
    computeFailed: 'Compute failed',
    geoSaved: 'Geographic distribution saved',
    sectorsSaved: 'Sector distribution saved',
    countriesSaved: 'Country distribution saved',
  },
  /** Build/version display (#198): the sidebar chip, the More sheet, the
   *  login page and the Settings → Preferences card. */
  about: {
    /** Accessible name of the visual chip ({version} carries the whole
     *  displayed string, e.g. "v1.0.0 · 03/10/2026, 14:22"). */
    chip: 'App version {version}',
    title: 'About this app',
    version: 'Version',
    commit: 'Commit',
    build: 'Build',
    /** sr-only suffix of the commit link (visible text stays the SHA). */
    openCommit: 'Open commit on GitHub',
    copy: 'Copy build info',
    copied: 'Build info copied',
    copyFailed: 'Could not copy build info',
    /** Empty-field placeholder in the card rows. */
    unavailable: 'Not available',
    hint: 'Include this line when reporting an issue.',
  },
}

/** Canonical dictionary shape derived from the English source of truth. */
export type Dictionary = typeof en
