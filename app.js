/* ==========================================================================
   مصروفي / Masrofi — Application State, Accounting & UI Controller
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'masrofi.v2';
  const LEGACY_KEY = 'masrofi.v1';
  const THEME_KEY = 'masrofi.theme';
  const CURRENCY = 'د.إ';
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  const I18N = window.MasrofiI18n;
  const AI = window.MasrofiAI;
  const t = (key, vars) => (I18N ? I18N.t(key, vars) : key);
  const curLabel = () => t('currency');

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const money = (n) => nf.format(round2(Number(n) || 0));
  const moneyText = (n) => `${money(n)} ${curLabel()}`;
  const moneyHtml = (n, prefix = '') =>
    `<span class="num">${escapeHtml(prefix)}${money(n)}</span> <span class="cur-inline">${escapeHtml(curLabel())}</span>`;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const fmtDate = (d) => I18N.formatDate(d);
  const fmtFullDate = (d) => I18N.formatFullDate(d);
  const fmtTime = (d) => I18N.formatTime(d);

  const typeLabel = (type) => {
    if (type === 'bank') return t('typeBank');
    if (type === 'credit') return t('typeCredit');
    return t('typeCash');
  };

  /* ===== Crisp Inline Icons (Lucide-style, 1.75px stroke) ===== */
  const ICONS = {
    bank: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
    cash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
    credit: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
    transfer: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4"/></svg>',
    income: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>',
    chevronDown: '<svg class="rare-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  };

  /* ===== Utilities ===== */
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));
  }

  function localDateKey(d = new Date()) {
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = String(key).split('T')[0].split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function toDatetimeLocalValue(date) {
    const d = date instanceof Date ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day}T${hh}:${mm}`;
  }

  function parseAmount(value) {
    if (value == null) return NaN;
    let s = String(value).trim();
    s = s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
    s = s.replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
    s = s.replace(/[,\s٬]/g, '').replace(/[٫]/g, '.').replace(/[−–—]/g, '-');
    if (!s) return NaN;
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  /* ===== Theme & Language ===== */
  function getThemePref() {
    try {
      return localStorage.getItem(THEME_KEY) || 'auto';
    } catch {
      return 'auto';
    }
  }

  function applyTheme(pref) {
    const mode = pref || getThemePref();
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch { /* ignore */ }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved = mode === 'dark' || (mode === 'auto' && prefersDark) ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0B0E11' : '#0F766E');
    syncThemeButtons(mode);
  }

  function syncThemeButtons(mode) {
    $$('[data-theme-pref]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themePref === mode);
    });
  }

  function switchLanguage(lang) {
    I18N.setLang(lang);
    fillPaydayOptions();
    if (isOpen('settingsSheet')) {
      const savedPayday = state.salary.payday ? String(state.salary.payday) : '';
      $('#salaryPaydaySelect').value = savedPayday;
      if (AI) {
        const curModel = $('#groqModelSelect').value || AI.getModel();
        $('#groqModelSelect').innerHTML = AI.getModels()
          .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`)
          .join('');
        $('#groqModelSelect').value = curModel;
      }
      const bankOrCash = state.accounts.filter((a) => a.type !== 'credit');
      const salAccVal = $('#salaryAccountSelect').value;
      $('#salaryAccountSelect').innerHTML = `<option value="">${escapeHtml(t('firstAvailableAccount'))}</option>` +
        (bankOrCash.length ? bankOrCash : state.accounts)
          .map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`)
          .join('');
      $('#salaryAccountSelect').value = salAccVal;
      $('#cycleInfoText').textContent = t('cycleInfo', {
        date: fmtDate(new Date(state.cycleStart)),
        spent: moneyText(spentThisCycle()),
      });
    }
    if (isOpen('onboardingSheet')) renderOnboardRows();
    if (isOpen('expenseSheet')) {
      renderExpenseAccountChips();
      renderExpenseCategoryChips();
    }
    if (isOpen('aiPreviewSheet')) renderAiPreviewList();
    render();
  }

  /* ===== State & Migration ===== */
  function defaultState() {
    return {
      version: 2,
      onboarded: false,
      currency: CURRENCY,
      accounts: [],
      transactions: [],
      salary: { amount: 0, payday: null, accountId: null },
      cycleStart: new Date().toISOString(),
      cycleHandled: null,
      lastAccountId: null,
    };
  }

  function normalizeAccount(acc) {
    const type = acc.type === 'bank' || acc.type === 'cash' || acc.type === 'credit' ? acc.type : 'cash';
    if (type === 'credit') {
      return {
        id: acc.id || uid(),
        name: String(acc.name || t('typeCreditShort')).trim(),
        type: 'credit',
        balance: 0,
        used: round2(Number(acc.used) || 0),
        limit: acc.limit != null && Number(acc.limit) > 0 ? round2(Number(acc.limit)) : null,
        rare: Boolean(acc.rare),
      };
    }
    return {
      id: acc.id || uid(),
      name: String(acc.name || typeLabel(type)).trim(),
      type,
      balance: round2(Number(acc.balance) || 0),
      used: 0,
      limit: null,
      rare: false,
    };
  }

  function migrateV1(v1) {
    const base = defaultState();
    const accounts = Array.isArray(v1.accounts)
      ? v1.accounts.map((a) => {
          if (a.type === 'credit') {
            const bal = Number(a.balance) || 0;
            return normalizeAccount({
              id: a.id,
              name: a.name,
              type: 'credit',
              used: bal < 0 ? Math.abs(bal) : 0,
              limit: bal > 0 ? bal : null,
              rare: false,
            });
          }
          return normalizeAccount(a);
        })
      : [];

    const transactions = Array.isArray(v1.expenses)
      ? v1.expenses.map((e) => ({
          id: e.id || uid(),
          kind: 'expense',
          amount: round2(Number(e.amount) || 0),
          note: String(e.note || '').trim(),
          accountId: e.accountId,
          toAccountId: null,
          date: e.date || new Date().toISOString(),
        }))
      : [];

    let cycleStart = base.cycleStart;
    if (v1.cycleStart) {
      cycleStart = v1.cycleStart.includes('T')
        ? v1.cycleStart
        : parseDateKey(v1.cycleStart).toISOString();
    }

    return {
      ...base,
      onboarded: Boolean(v1.onboarded),
      currency: CURRENCY,
      accounts,
      transactions,
      salary: { ...base.salary, ...(v1.salary || {}) },
      cycleStart,
      cycleHandled: v1.cycleHandled || null,
      lastAccountId: v1.lastAccountId || null,
    };
  }

  function loadState() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const base = defaultState();
        return {
          ...base,
          ...parsed,
          currency: CURRENCY,
          salary: { ...base.salary, ...(parsed.salary || {}) },
          accounts: Array.isArray(parsed.accounts) ? parsed.accounts.map(normalizeAccount) : [],
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        };
      }
      const rawV1 = localStorage.getItem(LEGACY_KEY);
      if (rawV1) {
        const migrated = migrateV1(JSON.parse(rawV1));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch { /* fall through */ }
    return defaultState();
  }

  let state = loadState();
  const ui = {
    tab: 'home',
    scope: 'cycle',
    filterAccountId: null,
    filterCategory: null,
    showAllCategories: false,
    searchOpen: false,
    searchQuery: '',
    showRareInExpense: false,
    expenseDateModified: false,
    expenseCategory: 'other',
    expenseCategoryManual: false,
    aiPreviewItems: [],
    isRecording: false,
    recSeconds: 0,
    recTimerId: null,
    voiceRecorder: null,
    undo: null,
    rareDetailsOpen: null,
  };

  const getTxCategory = (tx) => {
    if (!tx || tx.kind !== 'expense') return 'other';
    if (tx.category && AI?.getCategory(tx.category)?.id === tx.category) return tx.category;
    return AI ? AI.inferCategoryLocal(tx.note) : 'other';
  };

  let deferredInstallPrompt = null;

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast(t('errSaveStorage'));
    }
    render();
  }

  /* ===== Financial Accounting ===== */
  const findAccount = (id) => state.accounts.find((a) => a.id === id) || null;

  const liquidTotal = () =>
    round2(
      state.accounts
        .filter((a) => a.type === 'bank' || a.type === 'cash')
        .reduce((sum, a) => sum + (Number(a.balance) || 0), 0)
    );

  const creditUsedTotal = () =>
    round2(
      state.accounts
        .filter((a) => a.type === 'credit')
        .reduce((sum, a) => sum + (Number(a.used) || 0), 0)
    );

  const netRemaining = () => round2(liquidTotal() - creditUsedTotal());

  const cycleStartMs = () => new Date(state.cycleStart).getTime();

  const expensesThisCycle = () => {
    const start = cycleStartMs();
    return state.transactions.filter(
      (tx) => tx.kind === 'expense' && new Date(tx.date).getTime() >= start
    );
  };

  const spentThisCycle = () =>
    round2(expensesThisCycle().reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0));

  function applyAccountDelta(acc, amount, direction) {
    if (!acc) return;
    if (acc.type === 'credit') {
      acc.used = round2((Number(acc.used) || 0) - direction * amount);
    } else {
      acc.balance = round2((Number(acc.balance) || 0) + direction * amount);
    }
  }

  function applyTxImpact(tx, sign) {
    const amt = Number(tx.amount) || 0;
    if (tx.kind === 'expense') {
      applyAccountDelta(findAccount(tx.accountId), amt, -1 * sign);
    } else if (tx.kind === 'income') {
      applyAccountDelta(findAccount(tx.accountId), amt, 1 * sign);
    } else if (tx.kind === 'transfer') {
      applyAccountDelta(findAccount(tx.accountId), amt, -1 * sign);
      applyAccountDelta(findAccount(tx.toAccountId), amt, 1 * sign);
    }
  }

  /* ===== Payday Logic ===== */
  function paydayDate(payday, ref = new Date()) {
    const clamp = (y, m) => {
      const last = new Date(y, m + 1, 0).getDate();
      return new Date(y, m, Math.min(payday, last));
    };
    let d = clamp(ref.getFullYear(), ref.getMonth());
    const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
    if (d > today) d = clamp(ref.getFullYear(), ref.getMonth() - 1);
    return d;
  }

  function pendingSalary() {
    const { payday, amount } = state.salary;
    if (!payday || !(amount > 0)) return null;
    const d = paydayDate(payday);
    const key = localDateKey(d);
    const cycleKey = localDateKey(new Date(state.cycleStart));
    if (cycleKey >= key) return null;
    if (state.cycleHandled === key) return null;
    return { key, date: d };
  }

  /* ===== Rendering ===== */
  function syncCurrencyLabels() {
    $$('[data-currency-label]').forEach((el) => {
      el.textContent = curLabel();
    });
  }

  function render() {
    syncCurrencyLabels();

    if (!state.onboarded) {
      if (!isOpen('onboardingSheet')) openOnboarding();
      return;
    }

    const isHome = ui.tab === 'home';
    $('#viewHome').hidden = !isHome;
    $('#viewAccounts').hidden = isHome;

    $$('.dock-tab').forEach((btn) => {
      const active = btn.dataset.tab === ui.tab;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const curCycleDate = fmtDate(new Date(state.cycleStart));
    $('#headerSub').textContent = isHome
      ? t('headerSubCycle', { date: curCycleDate })
      : t('headerSubAccounts', { n: state.accounts.length });

    if (isHome) {
      renderHero();
      renderSmartBarHint();
      renderHomeAccounts();
      renderSalaryBanner();
      renderSpendingBreakdown();
      renderTransactions();
    } else {
      renderAccountsView();
    }
  }

  function renderHero() {
    const cur = escapeHtml(curLabel());
    const net = netRemaining();
    const liquid = liquidTotal();
    const creditUsed = creditUsedTotal();
    const spent = spentThisCycle();
    const salary = Number(state.salary.amount) || 0;
    const pct = salary > 0 ? Math.min(100, Math.max(0, (spent / salary) * 100)) : 0;
    const over = salary > 0 && spent > salary;
    const startLabel = fmtDate(new Date(state.cycleStart));

    $('#hero').innerHTML = `
      <div class="hero-card">
        <div class="hero-top">
          <span class="hero-cycle-label">${escapeHtml(t('sinceDate', { date: startLabel }))}</span>
          <button type="button" class="hero-cycle-btn" id="heroNewCycleBtn">${escapeHtml(t('newCycleBtn'))}</button>
        </div>

        <p class="hero-main-label">${escapeHtml(t('netRemainingLabel'))}</p>
        <div class="hero-amount-row">
          <p class="hero-amount num ${net < 0 ? 'negative' : ''}">${money(net)}</p>
          <span class="hero-currency">${cur}</span>
        </div>

        ${salary > 0 ? `
          <div class="hero-progress-wrap">
            <div class="hero-progress ${over ? 'over' : ''}">
              <span style="width:${pct}%"></span>
            </div>
            <div class="hero-progress-meta">
              <span>${over ? t('overSalary', { amt: moneyHtml(spent - salary) }) : t('pctOfSalary', { pct: `<span class="num">${Math.round(pct)}</span>` })}</span>
              <span>${moneyHtml(salary)}</span>
            </div>
          </div>
        ` : ''}

        <div class="hero-stats">
          <div class="hero-stat">
            <span class="hero-stat-label">${escapeHtml(t('statSpent'))}</span>
            <span class="hero-stat-val is-spent">${moneyHtml(spent)}</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat-label">${escapeHtml(t('statLiquid'))}</span>
            <span class="hero-stat-val is-liquid">${moneyHtml(liquid)}</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat-label">${escapeHtml(t('statCredit'))}</span>
            <span class="hero-stat-val is-credit">${moneyHtml(creditUsed)}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderSmartBarHint() {
    const hint = $('#smartSetupHint');
    if (hint) hint.hidden = Boolean(AI?.hasKey());
    $('#smartCloudHint').hidden = !AI?.hasKey();
  }

  function renderHomeAccounts() {
    const box = $('#homeAccounts');
    if (!state.accounts.length) {
      box.innerHTML = '';
      return;
    }

    const primary = state.accounts.filter((a) => !a.rare);
    const rareCards = state.accounts.filter((a) => a.rare);
    const rareUsed = round2(rareCards.reduce((sum, a) => sum + (Number(a.used) || 0), 0));

    const chipsHtml = primary.map((acc) => {
      const active = ui.filterAccountId === acc.id;
      const isCredit = acc.type === 'credit';
      const valText = isCredit
        ? (acc.used > 0 ? t('creditOwed', { amt: moneyHtml(acc.used) }) : moneyHtml(0))
        : moneyHtml(acc.balance);

      return `
        <button type="button" class="acct-chip ${active ? 'active' : ''}" data-filter-account="${escapeHtml(acc.id)}">
          <span class="acct-ico ${escapeHtml(acc.type)}">${ICONS[acc.type]}</span>
          <span class="acct-chip-txt">
            <span class="acct-chip-name">${escapeHtml(acc.name)}</span>
            <span class="acct-chip-val ${isCredit && acc.used > 0 ? 'credit-used' : ''}">${valText}</span>
          </span>
        </button>
      `;
    }).join('');

    const rarePillHtml = rareCards.length && rareUsed > 0
      ? `
        <button type="button" class="acct-chip rare-pill" id="jumpRareBtn">
          <span class="acct-ico credit">${ICONS.credit}</span>
          <span class="acct-chip-txt">
            <span class="acct-chip-name">${escapeHtml(t('otherCardsTitle', { n: rareCards.length }))}</span>
            <span class="acct-chip-val credit-used">${t('otherCardsOwed', { amt: moneyHtml(rareUsed) })}</span>
          </span>
        </button>
      `
      : '';

    box.innerHTML = `<div class="chips-row">${chipsHtml}${rarePillHtml}</div>`;
  }

  function renderSalaryBanner() {
    const box = $('#salaryBanner');
    const pending = pendingSalary();
    if (!pending) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `
      <div class="salary-banner">
        <div class="salary-banner-text">
          <strong>${escapeHtml(t('salaryBannerTitle', { amt: moneyText(state.salary.amount) }))}</strong>
          <small>${escapeHtml(t('salaryBannerSub', { date: fmtDate(pending.date) }))}</small>
        </div>
        <div class="banner-actions">
          <button type="button" class="primary-btn-sm" data-receive-salary>${escapeHtml(t('receiveSalaryBtn'))}</button>
          <button type="button" class="soft-btn" data-dismiss-salary>${escapeHtml(t('dismissBtn'))}</button>
        </div>
      </div>
    `;
  }

  function renderSpendingBreakdown() {
    const box = $('#spendingBreakdown');
    if (!box || !AI) return;
    const cycleExpenses = expensesThisCycle();
    const total = spentThisCycle();
    if (!cycleExpenses.length || !(total > 0)) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }

    const byCat = new Map();
    let otherCount = 0;
    for (const tx of cycleExpenses) {
      const catId = getTxCategory(tx);
      if (catId === 'other') otherCount++;
      const prev = byCat.get(catId) || { sum: 0, count: 0 };
      prev.sum = round2(prev.sum + (Number(tx.amount) || 0));
      prev.count += 1;
      byCat.set(catId, prev);
    }

    const sorted = [...byCat.entries()]
      .map(([id, data]) => ({ ...AI.getCategory(id), ...data }))
      .sort((a, b) => b.sum - a.sum);

    const visible = ui.showAllCategories ? sorted : sorted.slice(0, 4);
    const hasMore = sorted.length > 4;
    const showBatchBtn = AI.hasKey() && otherCount > 0;

    box.hidden = false;
    box.innerHTML = `
      <div class="breakdown-card">
        <div class="breakdown-head">
          <h3>${escapeHtml(t('breakdownTitle'))}</h3>
          ${showBatchBtn ? `<button type="button" class="link-btn" id="batchCategorizeBtn">${escapeHtml(t('batchCategorizeBtn'))}</button>` : ''}
        </div>
        <div class="breakdown-bar" aria-hidden="true">
          ${sorted.map((c) => {
            const pct = Math.max(2, (c.sum / total) * 100);
            return `<span class="breakdown-seg" style="width:${pct}%;background:var(${c.colorVar})"></span>`;
          }).join('')}
        </div>
        <div class="cat-list">
          ${visible.map((c) => {
            const pct = Math.round((c.sum / total) * 100);
            const active = ui.filterCategory === c.id;
            return `
              <button type="button" class="cat-row ${active ? 'active' : ''}" data-filter-category="${escapeHtml(c.id)}">
                <span class="cat-left">
                  <span class="cat-dot" style="background:var(${c.colorVar})"></span>
                  <span class="cat-name">${escapeHtml(c.label)}</span>
                  <span class="cat-count num">(${c.count})</span>
                </span>
                <span class="cat-right">
                  <span class="cat-pct num">${pct}%</span>
                  <span class="cat-amt">${moneyHtml(c.sum)}</span>
                </span>
              </button>
            `;
          }).join('')}
        </div>
        ${hasMore ? `
          <button type="button" class="link-btn breakdown-more" id="toggleBreakdownMore">
            ${escapeHtml(ui.showAllCategories ? t('showLess') : t('showAllCats', { n: sorted.length }))}
          </button>
        ` : ''}
      </div>
    `;
  }

  function filteredTransactions() {
    let list = [...state.transactions];
    if (ui.scope === 'cycle') {
      const start = cycleStartMs();
      list = list.filter((tx) => new Date(tx.date).getTime() >= start);
    }
    if (ui.filterAccountId) {
      list = list.filter(
        (tx) => tx.accountId === ui.filterAccountId || tx.toAccountId === ui.filterAccountId
      );
    }
    if (ui.filterCategory) {
      list = list.filter((tx) => tx.kind === 'expense' && getTxCategory(tx) === ui.filterCategory);
    }
    const q = ui.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((tx) => {
        const acc = findAccount(tx.accountId);
        const toAcc = findAccount(tx.toAccountId);
        const cat = AI?.getCategory(getTxCategory(tx))?.label || '';
        const hay = `${tx.note || ''} ${cat} ${acc?.name || ''} ${toAcc?.name || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function renderTransactions() {
    const totalCount = state.transactions.length;
    $('#toggleSearchBtn').hidden = totalCount < 5;

    $$('[data-scope]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.scope === ui.scope);
    });

    const filterBar = $('#activeFilterBar');
    const filterParts = [];
    if (ui.filterAccountId) {
      const acc = findAccount(ui.filterAccountId);
      if (acc) filterParts.push(acc.name);
      else ui.filterAccountId = null;
    }
    if (ui.filterCategory && AI) {
      filterParts.push(AI.getCategory(ui.filterCategory).label);
    }

    if (filterParts.length) {
      filterBar.hidden = false;
      filterBar.innerHTML = `
        <span>${escapeHtml(t('filteredBy'))} <strong>${escapeHtml(filterParts.join(' · '))}</strong></span>
        <button type="button" class="link-btn" id="clearAccountFilterBtn">${escapeHtml(t('clearFilter'))}</button>
      `;
    } else {
      filterBar.hidden = true;
    }

    const items = filteredTransactions();
    const countBadge = $('#txCount');
    countBadge.hidden = items.length === 0;
    countBadge.textContent = String(items.length);

    const listEl = $('#txList');
    if (!items.length) {
      const isFiltered = Boolean(ui.filterAccountId || ui.filterCategory || ui.searchQuery.trim());
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-ico">${ICONS.receipt}</div>
          <strong>${escapeHtml(isFiltered ? t('emptyFilteredTitle') : t('emptyDefaultTitle'))}</strong>
          <p>${escapeHtml(isFiltered ? t('emptyFilteredSub') : t('emptyDefaultSub'))}</p>
        </div>
      `;
      return;
    }

    const groups = new Map();
    items.forEach((tx) => {
      const key = localDateKey(new Date(tx.date));
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(tx);
    });

    listEl.innerHTML = [...groups.entries()].map(([key, dayItems]) => {
      const daySpent = round2(
        dayItems
          .filter((tx) => tx.kind === 'expense')
          .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)
      );
      return `
        <div class="day-group">
          <div class="day-head">
            <span>${escapeHtml(dayLabel(key))}</span>
            <span>${daySpent > 0 ? moneyHtml(daySpent) : ''}</span>
          </div>
          <ul class="tx-list">
            ${dayItems.map(txRowHtml).join('')}
          </ul>
        </div>
      `;
    }).join('');
  }

  function txRowHtml(tx) {
    const acc = findAccount(tx.accountId);
    const toAcc = findAccount(tx.toAccountId);
    const timeStr = fmtTime(new Date(tx.date));
    const arrow = I18N.isRtl() ? '←' : '→';

    let icoClass = acc?.type || 'cash';
    let icoSvg = ICONS[icoClass] || ICONS.cash;
    let title = tx.note || t('defaultExpenseNote');
    const cat = AI ? AI.getCategory(getTxCategory(tx)) : null;
    const catMeta = cat ? `<span class="tx-cat-dot" style="background:var(${cat.colorVar})"></span>${escapeHtml(cat.label)} · ` : '';
    let subHtml = `${catMeta}<bdi>${escapeHtml(acc ? acc.name : t('deletedAccount'))}</bdi> · <span class="num">${escapeHtml(timeStr)}</span>`;
    let amtPrefix = '−';
    let amtClass = 'is-expense';

    if (tx.kind === 'transfer') {
      icoClass = 'transfer';
      icoSvg = ICONS.transfer;
      title = tx.note || (toAcc?.type === 'credit' ? t('payCardNote', { name: toAcc.name }) : t('defaultTransferNote'));
      subHtml = `<bdi>${escapeHtml(acc ? acc.name : t('accountFallback'))}</bdi> ${arrow} <bdi>${escapeHtml(toAcc ? toAcc.name : t('accountFallback'))}</bdi> · <span class="num">${escapeHtml(timeStr)}</span>`;
      amtPrefix = '';
      amtClass = 'is-transfer';
    } else if (tx.kind === 'income') {
      icoClass = 'income';
      icoSvg = ICONS.income;
      title = tx.note || t('defaultIncomeNote');
      subHtml = `<bdi>${escapeHtml(acc ? acc.name : t('deletedAccount'))}</bdi> · <span class="num">${escapeHtml(timeStr)}</span>`;
      amtPrefix = '+';
      amtClass = 'is-income';
    }

    return `
      <li class="tx-item">
        <button type="button" class="tx-row-btn" data-edit-tx="${escapeHtml(tx.id)}">
          <span class="tx-ico ${escapeHtml(icoClass)}">${icoSvg}</span>
          <span class="tx-main">
            <span class="tx-note" dir="auto">${escapeHtml(title)}</span>
            <span class="tx-meta">${subHtml}</span>
          </span>
          <span class="tx-amt ${amtClass}">${moneyHtml(tx.amount, amtPrefix)}</span>
        </button>
      </li>
    `;
  }

  function dayLabel(key) {
    const today = localDateKey();
    const yesterday = localDateKey(new Date(Date.now() - 86400000));
    if (key === today) return t('today');
    if (key === yesterday) return t('yesterday');
    return fmtFullDate(parseDateKey(key));
  }

  /* ===== Accounts View ===== */
  function renderAccountsView() {
    const liquid = liquidTotal();
    const creditUsed = creditUsedTotal();
    $('#accountsSummaryText').textContent = t('accountsSummary', {
      liquid: moneyText(liquid),
      credit: moneyText(creditUsed),
    });

    const bankCash = state.accounts.filter((a) => a.type === 'bank' || a.type === 'cash');
    const mainCredit = state.accounts.filter((a) => a.type === 'credit' && !a.rare);
    const rareCredit = state.accounts.filter((a) => a.type === 'credit' && a.rare);

    const container = $('#accountsGroups');
    if (!state.accounts.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-ico">${ICONS.credit}</div>
          <strong>${escapeHtml(t('emptyAccountsTitle'))}</strong>
          <p>${escapeHtml(t('emptyAccountsSub'))}</p>
        </div>
      `;
      return;
    }

    let html = '';

    if (bankCash.length) {
      html += `
        <section class="acct-section">
          <div class="acct-section-head">
            <h3>${escapeHtml(t('banksAndCash', { n: bankCash.length }))}</h3>
            <span class="acct-section-total">${moneyHtml(liquid)}</span>
          </div>
          <div class="acct-list">${bankCash.map(accountRowHtml).join('')}</div>
        </section>
      `;
    }

    if (mainCredit.length) {
      const mainUsed = round2(mainCredit.reduce((s, a) => s + (Number(a.used) || 0), 0));
      html += `
        <section class="acct-section">
          <div class="acct-section-head">
            <h3>${escapeHtml(t('primaryCredit', { n: mainCredit.length }))}</h3>
            <span class="acct-section-total">${moneyHtml(mainUsed)}</span>
          </div>
          <div class="acct-list">${mainCredit.map(accountRowHtml).join('')}</div>
        </section>
      `;
    }

    if (rareCredit.length) {
      const rareUsed = round2(rareCredit.reduce((s, a) => s + (Number(a.used) || 0), 0));
      const isOpenAttr = ui.rareDetailsOpen !== null
        ? (ui.rareDetailsOpen ? 'open' : '')
        : (rareUsed > 0 ? 'open' : '');
      html += `
        <details class="rare-details" id="rareAccountsDetails" ${isOpenAttr}>
          <summary class="rare-summary">
            <span class="rare-summary-left">
              ${ICONS.chevronDown}
              <span>${escapeHtml(t('rareCards', { n: rareCredit.length }))}</span>
            </span>
            <span class="${rareUsed > 0 ? 'acct-card-bal is-credit' : 'muted'}">
              ${rareUsed > 0 ? t('otherCardsOwed', { amt: moneyHtml(rareUsed) }) : moneyHtml(0)}
            </span>
          </summary>
          <div class="acct-list">${rareCredit.map(accountRowHtml).join('')}</div>
        </details>
      `;
    }

    container.innerHTML = html;
  }

  function accountRowHtml(acc) {
    const isCredit = acc.type === 'credit';
    const val = isCredit ? acc.used : acc.balance;
    let subText = typeLabel(acc.type);
    let barHtml = '';

    if (isCredit) {
      if (acc.limit && acc.limit > 0) {
        const avail = round2(acc.limit - acc.used);
        const pct = Math.min(100, Math.max(0, (acc.used / acc.limit) * 100));
        subText = t('availOfLimit', { avail: money(avail), limit: money(acc.limit) });
        barHtml = `<div class="acct-limit-bar"><span style="width:${pct}%"></span></div>`;
      } else {
        subText = acc.used > 0 ? t('usedOnCard') : t('noDebt');
      }
    }

    const payBtn = isCredit && acc.used > 0
      ? `<button type="button" class="pay-card-btn" data-pay-card="${escapeHtml(acc.id)}">${escapeHtml(t('payBtn'))}</button>`
      : '';

    return `
      <div class="acct-card">
        <button type="button" class="acct-card-main" data-edit-account="${escapeHtml(acc.id)}">
          <span class="acct-ico ${escapeHtml(acc.type)}">${ICONS[acc.type]}</span>
          <span class="acct-card-info">
            <span class="acct-card-name" dir="auto">${escapeHtml(acc.name)}</span>
            <span class="acct-card-sub">${escapeHtml(subText)}</span>
            ${barHtml}
          </span>
        </button>
        <div class="acct-card-right">
          <span class="acct-card-bal ${isCredit && acc.used > 0 ? 'is-credit' : ''}">${moneyHtml(val)}</span>
          ${payBtn}
        </div>
      </div>
    `;
  }

  /* ===== Sheets Management ===== */
  const openSheets = () => $$('.sheet:not([hidden])');
  const isOpen = (id) => {
    const el = document.getElementById(id);
    return !!el && !el.hidden;
  };

  function openSheet(id, focusSel) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.classList.add('locked');
    const target = focusSel ? el.querySelector(focusSel) : el.querySelector('input:not([type="hidden"]), select');
    if (target) setTimeout(() => target.focus({ preventScroll: true }), 40);
  }

  function closeSheet(el) {
    if (!el) return;
    el.hidden = true;
    if (!openSheets().length) document.body.classList.remove('locked');
    if (document.activeElement && el.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  /* ===== In-App Confirm Dialog ===== */
  let confirmResolver = null;
  function askConfirm({ title, message, okText = t('confirmBtn'), danger = false }) {
    $('#confirmTitle').textContent = title;
    $('#confirmDesc').textContent = message;
    const okBtn = $('#confirmOkBtn');
    okBtn.textContent = okText;
    okBtn.classList.toggle('danger-fill', danger);
    openSheet('confirmSheet', '#confirmCancelBtn');
    return new Promise((resolve) => {
      confirmResolver = resolve;
    });
  }

  function resolveConfirm(val) {
    closeSheet($('#confirmSheet'));
    if (confirmResolver) {
      const fn = confirmResolver;
      confirmResolver = null;
      fn(val);
    }
  }

  /* ===== Toast with Undo ===== */
  let toastTimer = null;
  function showToast(message, undoAction = null) {
    const el = $('#toast');
    const msgEl = $('#toastMsg');
    const undoBtn = $('#toastUndoBtn');
    msgEl.textContent = message;

    if (undoAction) {
      ui.undo = undoAction;
      undoBtn.hidden = false;
    } else {
      ui.undo = null;
      undoBtn.hidden = true;
    }

    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
      ui.undo = null;
    }, undoAction ? 5000 : 2500);
  }

  function shake(el) {
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    el.focus?.();
  }

  /* ===== Expense Sheet (Add & Edit) ===== */
  function openExpenseSheet(editTx = null) {
    if (!state.accounts.length) {
      showToast(t('errAddAccountFirst'));
      ui.tab = 'accounts';
      render();
      openAccountSheet();
      return;
    }

    $('#expenseAmountErr').hidden = true;
    $('#expenseAccountErr').hidden = true;

    const isEdit = Boolean(editTx);
    $('#expenseEditId').value = isEdit ? editTx.id : '';
    $('#expenseSheetTitle').textContent = isEdit ? t('editExpenseTitle') : t('newExpenseTitle');
    $('#expenseSubmitBtn').textContent = isEdit ? t('saveEditBtn') : t('saveExpenseBtn');
    $('#expenseDeleteBtn').hidden = !isEdit;

    $('#expenseAmount').value = isEdit ? String(editTx.amount) : '';
    $('#expenseNote').value = isEdit ? (editTx.note || '') : '';

    const dt = isEdit ? new Date(editTx.date) : new Date();
    ui.expenseDateModified = false;
    $('#expenseDateInput').value = toDatetimeLocalValue(dt);
    $('#expenseDateLabel').textContent = isEdit ? `${fmtDate(dt)} · ${fmtTime(dt)}` : t('nowLabel');
    $('#expenseDateDetails').open = false;

    const selectedAccId = isEdit
      ? editTx.accountId
      : (findAccount(state.lastAccountId)?.id || state.accounts.find((a) => !a.rare)?.id || state.accounts[0]?.id);
    const selectedAcc = findAccount(selectedAccId);
    ui.showRareInExpense = Boolean(selectedAcc?.rare);

    $('#expenseAccountChips').dataset.selected = selectedAccId || '';
    ui.expenseCategoryManual = isEdit && Boolean(editTx.category);
    ui.expenseCategory = isEdit ? getTxCategory(editTx) : 'other';
    renderExpenseAccountChips();
    renderExpenseCategoryChips();
    renderRecentNoteChips();
    openSheet('expenseSheet', '#expenseAmount');
  }

  function renderExpenseAccountChips() {
    const box = $('#expenseAccountChips');
    const rareBox = $('#expenseRareChips');
    const toggleBtn = $('#toggleRareInExpense');
    const selectedId = box.dataset.selected;

    const primary = state.accounts.filter((a) => !a.rare);
    const rare = state.accounts.filter((a) => a.rare);

    const makeChip = (acc) => `
      <button type="button" class="chip ${acc.id === selectedId ? 'active' : ''}" data-pick-account="${escapeHtml(acc.id)}">
        <span>${escapeHtml(acc.name)}</span>
      </button>
    `;

    box.innerHTML = primary.length
      ? primary.map(makeChip).join('')
      : `<span class="muted small">${escapeHtml(t('allAccountsRare'))}</span>`;

    if (rare.length) {
      toggleBtn.hidden = false;
      toggleBtn.textContent = ui.showRareInExpense
        ? t('hideOtherCards')
        : t('showOtherCards', { n: rare.length });
      rareBox.hidden = !ui.showRareInExpense;
      rareBox.innerHTML = rare.map(makeChip).join('');
    } else {
      toggleBtn.hidden = true;
      rareBox.hidden = true;
      rareBox.innerHTML = '';
    }
  }

  function renderExpenseCategoryChips() {
    const box = $('#expenseCategoryChips');
    if (!box || !AI) return;
    box.innerHTML = AI.getCategories().map((c) => `
      <button type="button" class="chip note-chip ${c.id === ui.expenseCategory ? 'active' : ''}" data-pick-category="${escapeHtml(c.id)}">
        <span class="cat-dot" style="background:var(${c.colorVar})"></span>
        <span>${escapeHtml(c.label)}</span>
      </button>
    `).join('');
  }

  function renderRecentNoteChips() {
    const box = $('#recentNoteChips');
    const seen = new Set();
    const notes = [];
    for (const tx of state.transactions) {
      if (tx.kind === 'expense' && tx.note && !seen.has(tx.note)) {
        seen.add(tx.note);
        notes.push(tx.note);
        if (notes.length >= 6) break;
      }
    }
    if (!notes.length) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    box.innerHTML = notes
      .map((n) => `<button type="button" class="chip note-chip" dir="auto" data-fill-note="${escapeHtml(n)}">${escapeHtml(n)}</button>`)
      .join('');
  }

  /* ===== Account Sheet (Add & Edit) ===== */
  function setAccountTypeUI(type) {
    $('#accountTypeInput').value = type;
    $$('#accountTypeGroup [data-acc-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.accType === type);
    });
    const isCredit = type === 'credit';
    $('#bankCashFields').hidden = isCredit;
    $('#creditFields').hidden = !isCredit;
  }

  function openAccountSheet(editAcc = null) {
    $('#accountNameErr').hidden = true;
    const isEdit = Boolean(editAcc);
    $('#accountEditId').value = isEdit ? editAcc.id : '';
    $('#accountSheetTitle').textContent = isEdit ? t('editAccountTitle') : t('newAccountTitle');
    $('#accountDeleteBtn').hidden = !isEdit;

    setAccountTypeUI(isEdit ? editAcc.type : 'bank');
    $('#accountNameInput').value = isEdit ? editAcc.name : '';
    $('#accountBalanceInput').value = isEdit && editAcc.type !== 'credit' ? String(editAcc.balance) : '';
    $('#creditUsedInput').value = isEdit && editAcc.type === 'credit' ? String(editAcc.used) : '';
    $('#creditLimitInput').value = isEdit && editAcc.type === 'credit' && editAcc.limit ? String(editAcc.limit) : '';
    $('#creditRareInput').checked = isEdit && editAcc.type === 'credit' ? Boolean(editAcc.rare) : false;

    openSheet('accountSheet', '#accountNameInput');
  }

  /* ===== Transfer / Pay Card / Income Sheet ===== */
  function setTransferModeUI(mode) {
    $('#transferModeInput').value = mode;
    $$('#transferModeGroup [data-tx-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.txMode === mode);
    });
    const isTransfer = mode === 'transfer';
    $('#transferFromField').hidden = !isTransfer;
    $('#transferToLabel').textContent = isTransfer ? t('toAccountLabel') : t('intoAccountLabel');
    $('#transferHelperNote').textContent = isTransfer ? t('transferHelper') : t('incomeHelper');
  }

  function populateTransferSelects(preFrom = null, preTo = null) {
    const opts = state.accounts
      .map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${escapeHtml(typeLabel(a.type))})</option>`)
      .join('');
    $('#transferFromSelect').innerHTML = opts;
    $('#transferToSelect').innerHTML = opts;

    const defaultFrom = preFrom || state.accounts.find((a) => a.type === 'bank')?.id || state.accounts[0]?.id || '';
    const defaultTo = preTo
      || state.accounts.find((a) => a.id !== defaultFrom && a.type === 'credit')?.id
      || state.accounts.find((a) => a.id !== defaultFrom)?.id
      || defaultFrom;

    $('#transferFromSelect').value = defaultFrom;
    $('#transferToSelect').value = defaultTo;
  }

  function openTransferSheet({ mode = 'transfer', editTx = null, payCardId = null } = {}) {
    if (!state.accounts.length) {
      showToast(t('errAddAccountFirst'));
      return;
    }
    if (mode === 'transfer' && state.accounts.length < 2 && !editTx) {
      mode = 'income';
    }
    $('#transferAmountErr').hidden = true;
    $('#transferAccountsErr').hidden = true;

    const isEdit = Boolean(editTx);
    $('#transferEditId').value = isEdit ? editTx.id : '';
    $('#transferSheetTitle').textContent = isEdit ? t('editTxTitle') : t('transferSheetTitle');
    $('#transferDeleteBtn').hidden = !isEdit;

    const activeMode = isEdit ? editTx.kind : mode;
    setTransferModeUI(activeMode);

    if (isEdit) {
      populateTransferSelects(editTx.accountId, editTx.toAccountId || editTx.accountId);
      $('#transferAmount').value = String(editTx.amount);
      $('#transferNote').value = editTx.note || '';
    } else if (payCardId) {
      const card = findAccount(payCardId);
      const fromBank = state.accounts.find((a) => a.type === 'bank' && a.id !== payCardId)?.id
        || state.accounts.find((a) => a.id !== payCardId)?.id;
      populateTransferSelects(fromBank, payCardId);
      $('#transferAmount').value = card && card.used > 0 ? String(card.used) : '';
      $('#transferNote').value = card ? t('payCardNote', { name: card.name }) : '';
    } else {
      populateTransferSelects();
      $('#transferAmount').value = '';
      $('#transferNote').value = '';
    }

    openSheet('transferSheet', '#transferAmount');
  }

  /* ===== Settings Sheet ===== */
  function fillPaydayOptions() {
    const opts = `<option value="">${escapeHtml(t('paydayNone'))}</option>` +
      Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${escapeHtml(t('paydayDay', { d: i + 1 }))}</option>`).join('');
    $$('.payday-select').forEach((sel) => {
      sel.innerHTML = opts;
    });
  }

  function openSettingsSheet(scrollToGroq = false) {
    fillPaydayOptions();
    syncThemeButtons(getThemePref());
    I18N.applyDomTranslations();

    if (AI) {
      $('#groqApiKeyInput').value = AI.getKey();
      $('#groqApiKeyInput').type = 'password';
      $('#groqModelSelect').innerHTML = AI.getModels()
        .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`)
        .join('');
      $('#groqModelSelect').value = AI.getModel();
      $('#groqStatusText').hidden = true;
    }

    $('#salaryAmountInput').value = state.salary.amount > 0 ? String(state.salary.amount) : '';
    $('#salaryPaydaySelect').value = state.salary.payday ? String(state.salary.payday) : '';

    const bankOrCash = state.accounts.filter((a) => a.type !== 'credit');
    const salaryOpts = `<option value="">${escapeHtml(t('firstAvailableAccount'))}</option>` +
      (bankOrCash.length ? bankOrCash : state.accounts)
        .map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`)
        .join('');
    $('#salaryAccountSelect').innerHTML = salaryOpts;
    $('#salaryAccountSelect').value = state.salary.accountId || '';

    $('#cycleInfoText').textContent = t('cycleInfo', {
      date: fmtDate(new Date(state.cycleStart)),
      spent: moneyText(spentThisCycle()),
    });
    $('#installPwaBtn').hidden = !deferredInstallPrompt;

    openSheet('settingsSheet', scrollToGroq ? '#groqApiKeyInput' : undefined);
  }

  /* ===== AI Preview Sheet ===== */
  function openAiPreviewSheet(items, badgeText) {
    ui.aiPreviewItems = items.map((item) => ({ ...item }));
    $('#aiSourceBadge').textContent = badgeText;
    renderAiPreviewList();
    openSheet('aiPreviewSheet');
  }

  function renderAiPreviewList() {
    const box = $('#aiPreviewList');
    if (!ui.aiPreviewItems.length) {
      closeSheet($('#aiPreviewSheet'));
      return;
    }
    const accOptions = (selId) => state.accounts
      .map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === selId ? 'selected' : ''}>${escapeHtml(a.name)}</option>`)
      .join('');
    const catOptions = (selId) => (AI ? AI.getCategories() : [])
      .map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === selId ? 'selected' : ''}>${escapeHtml(c.label)}</option>`)
      .join('');

    box.innerHTML = ui.aiPreviewItems.map((item, idx) => `
      <div class="ai-preview-item" data-ai-idx="${idx}">
        <div class="ai-preview-top">
          <select data-ai-kind="${idx}" aria-label="${escapeHtml(t('accountTypeLabel'))}">
            <option value="expense" ${item.kind === 'expense' ? 'selected' : ''}>${escapeHtml(t('kindExpense'))}</option>
            <option value="transfer" ${item.kind === 'transfer' ? 'selected' : ''}>${escapeHtml(t('kindTransfer'))}</option>
            <option value="income" ${item.kind === 'income' ? 'selected' : ''}>${escapeHtml(t('kindIncome'))}</option>
          </select>
          <button type="button" class="icon-btn-sm" data-ai-remove="${idx}" aria-label="${escapeHtml(t('deleteTxBtn'))}">${ICONS.trash}</button>
        </div>
        <div class="ai-preview-grid">
          <input type="text" class="num" inputmode="decimal" data-ai-amount="${idx}" value="${escapeHtml(item.amount)}" placeholder="${escapeHtml(t('amountLabel'))}" aria-label="${escapeHtml(t('amountLabel'))}" />
          <input type="text" dir="auto" data-ai-note="${idx}" value="${escapeHtml(item.note)}" placeholder="${escapeHtml(t('descLabel'))}" aria-label="${escapeHtml(t('descLabel'))}" />
        </div>
        <div class="row2">
          <select data-ai-account="${idx}" aria-label="${escapeHtml(item.kind === 'transfer' ? t('fromAccountLabel') : t('accountFallback'))}">
            ${accOptions(item.accountId)}
          </select>
          ${item.kind === 'transfer'
            ? `<select data-ai-to="${idx}" aria-label="${escapeHtml(t('toAccountLabel'))}">${accOptions(item.toAccountId || state.accounts[0]?.id)}</select>`
            : (item.kind === 'expense'
              ? `<select data-ai-cat="${idx}" aria-label="${escapeHtml(t('categoryLabel'))}">${catOptions(item.category)}</select>`
              : '<div></div>')}
        </div>
      </div>
    `).join('');
  }

  /* ===== Onboarding Sheet ===== */
  let onboardRows = [];

  function openOnboarding() {
    fillPaydayOptions();
    onboardRows = [
      { id: uid(), name: t('starterBank1'), type: 'bank', balance: '' },
      { id: uid(), name: t('starterBank2'), type: 'bank', balance: '' },
      { id: uid(), name: t('starterCash'), type: 'cash', balance: '' },
      { id: uid(), name: t('starterCredit'), type: 'credit', balance: '' },
    ];
    renderOnboardRows();
    openSheet('onboardingSheet');
  }

  function renderOnboardRows() {
    const list = $('#onboardAccountsList');
    list.innerHTML = onboardRows.map((row, idx) => `
      <div class="onboard-row" data-row-idx="${idx}">
        <input type="text" dir="auto" data-ob-name="${idx}" value="${escapeHtml(row.name)}" placeholder="${escapeHtml(t('accountNameLabel'))}" aria-label="${escapeHtml(t('accountNameLabel'))}" />
        <select data-ob-type="${idx}" aria-label="${escapeHtml(t('accountTypeLabel'))}">
          <option value="bank" ${row.type === 'bank' ? 'selected' : ''}>${escapeHtml(t('typeBank'))}</option>
          <option value="cash" ${row.type === 'cash' ? 'selected' : ''}>${escapeHtml(t('typeCash'))}</option>
          <option value="credit" ${row.type === 'credit' ? 'selected' : ''}>${escapeHtml(t('typeCreditShort'))}</option>
        </select>
        <input type="text" class="num" inputmode="decimal" data-ob-bal="${idx}" value="${escapeHtml(row.balance)}" placeholder="${escapeHtml(row.type === 'credit' ? t('onboardPlaceholderUsed') : t('onboardPlaceholderBal'))}" aria-label="${escapeHtml(t('amountLabel'))}" />
        <button type="button" class="icon-btn-sm onboard-del" data-ob-del="${idx}" aria-label="${escapeHtml(t('deleteAccountBtn'))}" ${onboardRows.length <= 1 ? 'disabled' : ''}>${ICONS.trash}</button>
      </div>
    `).join('');
  }

  /* ===== Export / Backup ===== */
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV() {
    const header = [
      t('csvDate'), t('csvType'), t('csvAmount'), t('csvCurrency'),
      t('csvCategory'), t('csvNote'), t('csvFrom'), t('csvTo'),
    ];
    const kindMap = {
      expense: t('kindExpense'),
      income: t('kindIncome'),
      transfer: t('kindTransfer'),
    };
    const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const rows = [...state.transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((tx) => [
        tx.date,
        kindMap[tx.kind] || tx.kind,
        tx.amount,
        curLabel(),
        tx.kind === 'expense' && AI ? AI.getCategory(getTxCategory(tx)).label : '',
        tx.note || '',
        findAccount(tx.accountId)?.name || '',
        findAccount(tx.toAccountId)?.name || '',
      ].map(escCsv).join(','));

    const csv = '\uFEFF' + [header.map(escCsv).join(','), ...rows].join('\r\n');
    downloadFile(`masrofi-transactions-${localDateKey()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast(t('msgCsvExported'));
  }

  /* ===== Event Bindings ===== */
  function bindEvents() {
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (getThemePref() === 'auto') applyTheme('auto');
      });
    }

    // Header & Language actions
    const toggleLang = () => switchLanguage(I18N.getLang() === 'ar' ? 'en' : 'ar');
    $('#langToggleBtn').addEventListener('click', toggleLang);
    $('#onboardLangBtn').addEventListener('click', toggleLang);
    $$('[data-lang-pref]').forEach((btn) => {
      btn.addEventListener('click', () => switchLanguage(btn.dataset.langPref));
    });

    $('#themeToggleBtn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    $('#settingsBtn').addEventListener('click', () => openSettingsSheet(false));
    $('#smartSetupBtn').addEventListener('click', () => openSettingsSheet(true));

    // Smart Bar Submit (Groq or Local Fallback)
    async function processSmartInput(text) {
      if (!state.accounts.length) {
        showToast(t('errAddAccountFirst'));
        ui.tab = 'accounts';
        render();
        openAccountSheet();
        return;
      }
      const sendBtn = $('#smartSendBtn');
      sendBtn.disabled = true;
      sendBtn.classList.add('is-loading');

      try {
        let result;
        if (AI?.hasKey()) {
          try {
            result = await AI.parseWithGroq(text, state.accounts, state.lastAccountId);
          } catch (err) {
            const msg = String(err?.message || '');
            if (msg.includes('401') || msg.toLowerCase().includes('invalid api key')) {
              showToast(t('errGroqInvalidKey'));
              return;
            }
            result = AI.parseLocally(text, state.accounts, state.lastAccountId);
          }
        } else {
          result = AI.parseLocally(text, state.accounts, state.lastAccountId);
        }

        if (!result.items.length) {
          showToast(t('errSmartNoAmount'));
          shake($('#smartInput'));
          return;
        }
        const badge = result.source === 'groq'
          ? t('aiGroqBadge', { sec: (result.elapsedMs / 1000).toFixed(1) })
          : t('aiLocalBadge');
        openAiPreviewSheet(result.items, badge);
      } finally {
        sendBtn.disabled = false;
        sendBtn.classList.remove('is-loading');
      }
    }

    $('#smartForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#smartInput');
      const text = input.value.trim();
      if (!text) {
        shake(input);
        return;
      }
      processSmartInput(text);
    });

    function stopVoiceTimer() {
      clearInterval(ui.recTimerId);
      ui.recTimerId = null;
      ui.isRecording = false;
      $('#smartMicBtn').classList.remove('recording');
      $('#smartRecTimer').hidden = true;
      $('#smartMicBtn').setAttribute('aria-label', t('smartMicAria'));
    }

    $('#smartMicBtn').addEventListener('click', async () => {
      if (!AI?.hasKey()) {
        showToast(t('errVoiceNeedsKey'));
        openSettingsSheet(true);
        return;
      }
      if (!ui.isRecording) {
        const rec = AI.createVoiceRecorder();
        if (!rec.isSupported()) {
          showToast(t('errVoiceUnsupported'));
          return;
        }
        try {
          await rec.start();
          ui.voiceRecorder = rec;
          ui.isRecording = true;
          ui.recSeconds = 0;
          $('#smartMicBtn').classList.add('recording');
          $('#smartRecTimer').hidden = false;
          $('#smartRecTimer').textContent = '0:00';
          $('#smartMicBtn').setAttribute('aria-label', t('smartStopAria'));
          ui.recTimerId = setInterval(() => {
            ui.recSeconds += 1;
            const mm = Math.floor(ui.recSeconds / 60);
            const ss = String(ui.recSeconds % 60).padStart(2, '0');
            $('#smartRecTimer').textContent = `${mm}:${ss}`;
            if (ui.recSeconds >= 45) $('#smartMicBtn').click();
          }, 1000);
        } catch {
          showToast(t('errMicDenied'));
        }
      } else {
        const rec = ui.voiceRecorder;
        stopVoiceTimer();
        const sendBtn = $('#smartSendBtn');
        sendBtn.disabled = true;
        sendBtn.classList.add('is-loading');
        try {
          const blob = await rec.stop();
          const transcript = await AI.transcribeAudioWithGroq(blob);
          if (!transcript) {
            showToast(t('errVoiceEmpty'));
            return;
          }
          $('#smartInput').value = transcript;
          await processSmartInput(transcript);
        } catch (err) {
          showToast(t('errVoiceFailed', { msg: err?.message || '' }));
        } finally {
          sendBtn.disabled = false;
          sendBtn.classList.remove('is-loading');
        }
      }
    });

    // AI Preview Sheet Events
    $('#aiPreviewList').addEventListener('input', (e) => {
      const amtIdx = e.target.dataset.aiAmount;
      const noteIdx = e.target.dataset.aiNote;
      if (amtIdx !== undefined) ui.aiPreviewItems[Number(amtIdx)].amount = e.target.value;
      if (noteIdx !== undefined) ui.aiPreviewItems[Number(noteIdx)].note = e.target.value;
    });

    $('#aiPreviewList').addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.aiKind !== undefined) {
        const item = ui.aiPreviewItems[Number(el.dataset.aiKind)];
        item.kind = el.value;
        if (item.kind === 'transfer' && (!item.toAccountId || item.toAccountId === item.accountId)) {
          item.toAccountId = state.accounts.find((a) => a.id !== item.accountId)?.id || item.accountId;
        }
        renderAiPreviewList();
      } else if (el.dataset.aiAccount !== undefined) {
        ui.aiPreviewItems[Number(el.dataset.aiAccount)].accountId = el.value;
      } else if (el.dataset.aiTo !== undefined) {
        ui.aiPreviewItems[Number(el.dataset.aiTo)].toAccountId = el.value;
      } else if (el.dataset.aiCat !== undefined) {
        ui.aiPreviewItems[Number(el.dataset.aiCat)].category = el.value;
      }
    });

    $('#aiPreviewList').addEventListener('click', (e) => {
      const rem = e.target.closest('[data-ai-remove]');
      if (!rem) return;
      ui.aiPreviewItems.splice(Number(rem.dataset.aiRemove), 1);
      renderAiPreviewList();
    });

    $('#aiPreviewForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const committed = [];
      const baseTime = Date.now();
      for (let i = 0; i < ui.aiPreviewItems.length; i++) {
        const row = ui.aiPreviewItems[i];
        const amt = parseAmount(row.amount);
        if (!(amt > 0)) {
          showToast(t('errAllAmountsPositive'));
          return;
        }
        if (row.kind === 'transfer' && row.accountId === row.toAccountId) {
          showToast(t('errSameAccount'));
          return;
        }
        committed.push({
          id: uid(),
          kind: row.kind,
          amount: round2(amt),
          note: String(row.note || '').trim(),
          accountId: row.accountId,
          toAccountId: row.kind === 'transfer' ? row.toAccountId : null,
          category: row.kind === 'expense' ? (row.category || 'other') : undefined,
          date: new Date(baseTime + i).toISOString(),
        });
      }

      for (const tx of committed) {
        state.transactions.unshift(tx);
        applyTxImpact(tx, 1);
      }
      if (committed.length) {
        state.lastAccountId = committed[committed.length - 1].accountId;
      }
      save();
      $('#smartInput').value = '';
      closeSheet($('#aiPreviewSheet'));
      const count = committed.length;
      showToast(count > 1 ? t('msgBatchSavedMulti', { n: count }) : t('msgBatchSavedOne'), {
        restoreFn: () => {
          const ids = new Set(committed.map((c) => c.id));
          for (const tx of committed) applyTxImpact(tx, -1);
          state.transactions = state.transactions.filter((x) => !ids.has(x.id));
          save();
          showToast(t('msgBatchUndone'));
        },
      });
    });

    // Breakdown Card Events
    $('#spendingBreakdown').addEventListener('click', async (e) => {
      const catBtn = e.target.closest('[data-filter-category]');
      if (catBtn) {
        const catId = catBtn.dataset.filterCategory;
        ui.filterCategory = ui.filterCategory === catId ? null : catId;
        render();
        return;
      }
      if (e.target.closest('#toggleBreakdownMore')) {
        ui.showAllCategories = !ui.showAllCategories;
        renderSpendingBreakdown();
        return;
      }
      const batchBtn = e.target.closest('#batchCategorizeBtn');
      if (batchBtn && AI?.hasKey()) {
        const targets = expensesThisCycle().filter((tx) => getTxCategory(tx) === 'other');
        if (!targets.length) return;
        batchBtn.disabled = true;
        batchBtn.textContent = t('batchCategorizing');
        try {
          const map = await AI.categorizeBatchWithGroq(targets);
          let updated = 0;
          for (const tx of state.transactions) {
            if (map[tx.id]) {
              tx.category = map[tx.id];
              updated += 1;
            }
          }
          save();
          showToast(updated ? t('msgBatchCategorized', { n: updated }) : t('msgBatchAlreadyCategorized'));
        } catch (err) {
          showToast(t('errCategorizeFailed', { msg: err?.message || '' }));
        } finally {
          batchBtn.disabled = false;
          batchBtn.textContent = t('batchCategorizeBtn');
        }
      }
    });

    // Bottom dock navigation
    $$('.dock-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.tab = btn.dataset.tab;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    $('#addExpenseBtn').addEventListener('click', () => openExpenseSheet());

    // Sheet close handlers
    document.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-close]');
      if (closer) closeSheet(closer.closest('.sheet'));
      if (e.target.closest('[data-confirm-cancel]')) resolveConfirm(false);
    });

    $('#confirmOkBtn').addEventListener('click', () => resolveConfirm(true));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const sheets = openSheets();
        if (!sheets.length) return;
        const top = sheets[sheets.length - 1];
        if (top.id === 'confirmSheet') resolveConfirm(false);
        else if (top.id !== 'onboardingSheet') closeSheet(top);
      }
    });

    // Toast Undo
    $('#toastUndoBtn').addEventListener('click', () => {
      if (ui.undo?.restoreFn) {
        ui.undo.restoreFn();
        ui.undo = null;
        $('#toast').hidden = true;
      }
    });

    // Home interactions
    $('#hero').addEventListener('click', async (e) => {
      if (e.target.closest('#heroNewCycleBtn')) {
        const ok = await askConfirm({
          title: t('msgNewCycleTitle'),
          message: t('msgNewCycleBody'),
          okText: t('msgStartCycleOk'),
        });
        if (!ok) return;
        state.cycleStart = new Date().toISOString();
        state.cycleHandled = null;
        save();
        showToast(t('msgNewCycleStarted'));
      }
    });

    $('#homeAccounts').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter-account]');
      if (chip) {
        const id = chip.dataset.filterAccount;
        ui.filterAccountId = ui.filterAccountId === id ? null : id;
        render();
        return;
      }
      if (e.target.closest('#jumpRareBtn')) {
        ui.tab = 'accounts';
        ui.rareDetailsOpen = true;
        render();
      }
    });

    $('#salaryBanner').addEventListener('click', (e) => {
      const pending = pendingSalary();
      if (!pending) return;
      if (e.target.closest('[data-receive-salary]')) {
        const acc = findAccount(state.salary.accountId)
          || state.accounts.find((a) => a.type === 'bank')
          || state.accounts.find((a) => a.type === 'cash')
          || state.accounts[0];
        if (acc && state.salary.amount > 0) {
          const tx = {
            id: uid(),
            kind: 'income',
            amount: round2(state.salary.amount),
            note: t('monthlySalaryNote'),
            accountId: acc.id,
            toAccountId: null,
            date: new Date().toISOString(),
          };
          state.transactions.unshift(tx);
          applyTxImpact(tx, 1);
        }
        state.cycleStart = new Date().toISOString();
        state.cycleHandled = pending.key;
        save();
        showToast(t('msgSalaryAdded'));
      }
      if (e.target.closest('[data-dismiss-salary]')) {
        state.cycleHandled = pending.key;
        save();
      }
    });

    // Transaction controls
    $$('[data-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.scope = btn.dataset.scope;
        renderTransactions();
      });
    });

    $('#toggleSearchBtn').addEventListener('click', () => {
      ui.searchOpen = !ui.searchOpen;
      $('#searchBar').hidden = !ui.searchOpen;
      $('#toggleSearchBtn').classList.toggle('active', ui.searchOpen);
      if (ui.searchOpen) $('#searchInput').focus();
      else {
        ui.searchQuery = '';
        $('#searchInput').value = '';
        $('#clearSearchBtn').hidden = true;
        renderTransactions();
      }
    });

    $('#searchInput').addEventListener('input', (e) => {
      ui.searchQuery = e.target.value;
      $('#clearSearchBtn').hidden = !ui.searchQuery;
      renderTransactions();
    });

    $('#clearSearchBtn').addEventListener('click', () => {
      ui.searchQuery = '';
      $('#searchInput').value = '';
      $('#clearSearchBtn').hidden = true;
      $('#searchInput').focus();
      renderTransactions();
    });

    $('#activeFilterBar').addEventListener('click', (e) => {
      if (e.target.closest('#clearAccountFilterBtn')) {
        ui.filterAccountId = null;
        ui.filterCategory = null;
        render();
      }
    });

    $('#txList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-edit-tx]');
      if (!btn) return;
      const tx = state.transactions.find((x) => x.id === btn.dataset.editTx);
      if (!tx) return;
      if (tx.kind === 'expense') openExpenseSheet(tx);
      else openTransferSheet({ editTx: tx });
    });

    // Expense Sheet Events
    $('#expenseSheet').addEventListener('click', (e) => {
      const accBtn = e.target.closest('[data-pick-account]');
      if (accBtn) {
        $('#expenseAccountChips').dataset.selected = accBtn.dataset.pickAccount;
        $('#expenseAccountErr').hidden = true;
        renderExpenseAccountChips();
        return;
      }
      const catBtn = e.target.closest('[data-pick-category]');
      if (catBtn) {
        ui.expenseCategory = catBtn.dataset.pickCategory;
        ui.expenseCategoryManual = true;
        renderExpenseCategoryChips();
        return;
      }
      const noteBtn = e.target.closest('[data-fill-note]');
      if (noteBtn) {
        $('#expenseNote').value = noteBtn.dataset.fillNote;
        if (!ui.expenseCategoryManual && AI) {
          ui.expenseCategory = AI.inferCategoryLocal($('#expenseNote').value);
          renderExpenseCategoryChips();
        }
      }
    });

    $('#expenseNote').addEventListener('input', (e) => {
      if (!ui.expenseCategoryManual && AI) {
        ui.expenseCategory = AI.inferCategoryLocal(e.target.value);
        renderExpenseCategoryChips();
      }
    });

    $('#toggleRareInExpense').addEventListener('click', () => {
      ui.showRareInExpense = !ui.showRareInExpense;
      renderExpenseAccountChips();
    });

    $('#expenseDateInput').addEventListener('input', () => {
      ui.expenseDateModified = true;
    });

    $('#expenseForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const amtEl = $('#expenseAmount');
      const amount = parseAmount(amtEl.value);
      if (!(amount > 0)) {
        $('#expenseAmountErr').textContent = t('errAmountPositive');
        $('#expenseAmountErr').hidden = false;
        shake(amtEl);
        return;
      }
      const accountId = $('#expenseAccountChips').dataset.selected;
      if (!accountId || !findAccount(accountId)) {
        $('#expenseAccountErr').textContent = t('errPickAccount');
        $('#expenseAccountErr').hidden = false;
        return;
      }

      const editId = $('#expenseEditId').value;
      const note = $('#expenseNote').value.trim();
      const dateVal = $('#expenseDateInput').value;
      const dateIso = (editId || ui.expenseDateModified) && dateVal
        ? new Date(dateVal).toISOString()
        : new Date().toISOString();

      if (editId) {
        const idx = state.transactions.findIndex((x) => x.id === editId);
        if (idx >= 0) {
          const oldTx = { ...state.transactions[idx] };
          applyTxImpact(oldTx, -1);
          const updated = {
            ...oldTx,
            amount: round2(amount),
            note,
            accountId,
            category: ui.expenseCategory,
            date: dateIso,
          };
          state.transactions[idx] = updated;
          applyTxImpact(updated, 1);
          state.lastAccountId = accountId;
          save();
          closeSheet($('#expenseSheet'));
          showToast(t('msgExpenseUpdated'));
        }
      } else {
        const newTx = {
          id: uid(),
          kind: 'expense',
          amount: round2(amount),
          note,
          accountId,
          toAccountId: null,
          category: ui.expenseCategory,
          date: dateIso,
        };
        state.transactions.unshift(newTx);
        applyTxImpact(newTx, 1);
        state.lastAccountId = accountId;
        save();
        closeSheet($('#expenseSheet'));
        showToast(t('msgExpenseSaved'), {
          restoreFn: () => {
            const idx = state.transactions.findIndex((x) => x.id === newTx.id);
            if (idx >= 0) {
              applyTxImpact(newTx, -1);
              state.transactions.splice(idx, 1);
              save();
              showToast(t('msgExpenseUndone'));
            }
          },
        });
      }
    });

    $('#expenseDeleteBtn').addEventListener('click', () => {
      const editId = $('#expenseEditId').value;
      const idx = state.transactions.findIndex((x) => x.id === editId);
      if (idx < 0) return;
      const removed = { ...state.transactions[idx] };
      applyTxImpact(removed, -1);
      state.transactions.splice(idx, 1);
      save();
      closeSheet($('#expenseSheet'));
      showToast(t('msgExpenseDeleted'), {
        restoreFn: () => {
          state.transactions.splice(Math.min(idx, state.transactions.length), 0, removed);
          applyTxImpact(removed, 1);
          save();
          showToast(t('msgExpenseRestored'));
        },
      });
    });

    // Accounts View Events
    $('#addAccountBtn').addEventListener('click', () => openAccountSheet());
    $('#openTransferBtn').addEventListener('click', () => openTransferSheet());

    $('#accountsGroups').addEventListener('click', (e) => {
      const payBtn = e.target.closest('[data-pay-card]');
      if (payBtn) {
        openTransferSheet({ mode: 'transfer', payCardId: payBtn.dataset.payCard });
        return;
      }
      const editBtn = e.target.closest('[data-edit-account]');
      if (editBtn) {
        const acc = findAccount(editBtn.dataset.editAccount);
        if (acc) openAccountSheet(acc);
      }
    });

    $('#accountsGroups').addEventListener('toggle', (e) => {
      if (e.target.id === 'rareAccountsDetails') {
        ui.rareDetailsOpen = e.target.open;
      }
    }, true);

    // Account Sheet Events
    $$('#accountTypeGroup [data-acc-type]').forEach((btn) => {
      btn.addEventListener('click', () => setAccountTypeUI(btn.dataset.accType));
    });

    $('#accountForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = $('#accountNameInput');
      const name = nameEl.value.trim();
      if (!name) {
        $('#accountNameErr').textContent = t('errAccountName');
        $('#accountNameErr').hidden = false;
        shake(nameEl);
        return;
      }

      const type = $('#accountTypeInput').value;
      const editId = $('#accountEditId').value;

      let accData;
      if (type === 'credit') {
        const usedRaw = parseAmount($('#creditUsedInput').value);
        const limitRaw = parseAmount($('#creditLimitInput').value);
        accData = {
          name,
          type: 'credit',
          balance: 0,
          used: Number.isFinite(usedRaw) ? round2(usedRaw) : 0,
          limit: Number.isFinite(limitRaw) && limitRaw > 0 ? round2(limitRaw) : null,
          rare: $('#creditRareInput').checked,
        };
      } else {
        const balRaw = parseAmount($('#accountBalanceInput').value);
        accData = {
          name,
          type,
          balance: Number.isFinite(balRaw) ? round2(balRaw) : 0,
          used: 0,
          limit: null,
          rare: false,
        };
      }

      if (editId) {
        const acc = findAccount(editId);
        if (acc) Object.assign(acc, accData);
        showToast(t('msgAccountUpdated'));
      } else {
        state.accounts.push({ id: uid(), ...accData });
        showToast(t('msgAccountAdded'));
      }
      save();
      closeSheet($('#accountSheet'));
    });

    $('#accountDeleteBtn').addEventListener('click', async () => {
      const id = $('#accountEditId').value;
      const acc = findAccount(id);
      if (!acc) return;
      const linked = state.transactions.filter((x) => x.accountId === id || x.toAccountId === id).length;
      const ok = await askConfirm({
        title: t('msgDeleteAccountTitle', { name: acc.name }),
        message: linked ? t('msgDeleteAccountLinked', { n: linked }) : t('msgDeleteAccountConfirm'),
        okText: t('deleteAccountBtn'),
        danger: true,
      });
      if (!ok) return;

      state.accounts = state.accounts.filter((a) => a.id !== id);
      state.transactions = state.transactions.filter((x) => x.accountId !== id && x.toAccountId !== id);
      if (state.salary.accountId === id) state.salary.accountId = null;
      if (state.lastAccountId === id) state.lastAccountId = null;
      if (ui.filterAccountId === id) ui.filterAccountId = null;
      save();
      closeSheet($('#accountSheet'));
      showToast(t('msgAccountDeleted'));
    });

    // Transfer / Income Sheet Events
    $$('#transferModeGroup [data-tx-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setTransferModeUI(btn.dataset.txMode));
    });

    $('#transferForm').addEventListener('submit', (e) => {
      e.preventDefault();
      $('#transferAmountErr').hidden = true;
      $('#transferAccountsErr').hidden = true;

      const amtEl = $('#transferAmount');
      const amount = parseAmount(amtEl.value);
      if (!(amount > 0)) {
        $('#transferAmountErr').textContent = t('errAmountPositive');
        $('#transferAmountErr').hidden = false;
        shake(amtEl);
        return;
      }

      const mode = $('#transferModeInput').value;
      const fromId = $('#transferFromSelect').value;
      const toId = $('#transferToSelect').value;

      if (mode === 'transfer' && fromId === toId) {
        $('#transferAccountsErr').textContent = t('errSameAccount');
        $('#transferAccountsErr').hidden = false;
        return;
      }

      const editId = $('#transferEditId').value;
      const note = $('#transferNote').value.trim();

      const txPayload = {
        kind: mode,
        amount: round2(amount),
        note,
        accountId: mode === 'transfer' ? fromId : toId,
        toAccountId: mode === 'transfer' ? toId : null,
      };

      if (editId) {
        const idx = state.transactions.findIndex((x) => x.id === editId);
        if (idx >= 0) {
          const oldTx = { ...state.transactions[idx] };
          applyTxImpact(oldTx, -1);
          const updated = { ...oldTx, ...txPayload };
          state.transactions[idx] = updated;
          applyTxImpact(updated, 1);
          save();
          closeSheet($('#transferSheet'));
          showToast(t('msgTxUpdated'));
        }
      } else {
        const newTx = {
          id: uid(),
          ...txPayload,
          date: new Date().toISOString(),
        };
        state.transactions.unshift(newTx);
        applyTxImpact(newTx, 1);
        save();
        closeSheet($('#transferSheet'));
        showToast(mode === 'transfer' ? t('msgTransferDone') : t('msgIncomeDone'));
      }
    });

    $('#transferDeleteBtn').addEventListener('click', () => {
      const editId = $('#transferEditId').value;
      const idx = state.transactions.findIndex((x) => x.id === editId);
      if (idx < 0) return;
      const removed = { ...state.transactions[idx] };
      applyTxImpact(removed, -1);
      state.transactions.splice(idx, 1);
      save();
      closeSheet($('#transferSheet'));
      showToast(t('msgTxDeleted'), {
        restoreFn: () => {
          state.transactions.splice(Math.min(idx, state.transactions.length), 0, removed);
          applyTxImpact(removed, 1);
          save();
          showToast(t('msgTxRestored'));
        },
      });
    });

    // Settings Sheet Events
    $$('[data-theme-pref]').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themePref));
    });

    $('#toggleGroqKeyBtn').addEventListener('click', () => {
      const inp = $('#groqApiKeyInput');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    $('#saveGroqBtn').addEventListener('click', () => {
      if (!AI) return;
      AI.setKey($('#groqApiKeyInput').value);
      AI.setModel($('#groqModelSelect').value);
      renderSmartBarHint();
      renderSpendingBreakdown();
      const status = $('#groqStatusText');
      status.hidden = false;
      status.className = 'groq-status small is-ok';
      status.textContent = AI.hasKey() ? t('msgGroqSaved') : t('msgGroqCleared');
      showToast(AI.hasKey() ? t('msgGroqToastSaved') : t('msgGroqToastCleared'));
    });

    $('#testGroqBtn').addEventListener('click', async () => {
      if (!AI) return;
      const btn = $('#testGroqBtn');
      const status = $('#groqStatusText');
      const key = $('#groqApiKeyInput').value.trim();
      const model = $('#groqModelSelect').value;

      btn.disabled = true;
      status.hidden = false;
      status.className = 'groq-status small';
      status.textContent = t('msgGroqTesting');

      const res = await AI.testGroqConnection(key, model);
      btn.disabled = false;
      if (res.ok) {
        AI.setKey(key);
        AI.setModel(model);
        renderSmartBarHint();
        renderSpendingBreakdown();
        status.className = 'groq-status small is-ok';
        status.textContent = t('msgGroqOk', { sec: (res.elapsedMs / 1000).toFixed(2) });
      } else {
        status.className = 'groq-status small is-err';
        status.textContent = t('msgGroqFail', { msg: res.error });
      }
    });

    $('#saveSalaryBtn').addEventListener('click', () => {
      const amt = parseAmount($('#salaryAmountInput').value);
      state.salary.amount = Number.isFinite(amt) && amt > 0 ? round2(amt) : 0;
      state.salary.payday = Number($('#salaryPaydaySelect').value) || null;
      state.salary.accountId = $('#salaryAccountSelect').value || null;
      save();
      showToast(t('msgSalarySaved'));
    });

    $('#newCycleBtn').addEventListener('click', async () => {
      const ok = await askConfirm({
        title: t('msgNewCycleTitle'),
        message: t('msgNewCycleBody'),
        okText: t('msgStartCycleOk'),
      });
      if (!ok) return;
      state.cycleStart = new Date().toISOString();
      state.cycleHandled = null;
      save();
      closeSheet($('#settingsSheet'));
      showToast(t('msgNewCycleStarted'));
    });

    $('#exportJsonBtn').addEventListener('click', () => {
      downloadFile(
        `masrofi-backup-${localDateKey()}.json`,
        JSON.stringify(state, null, 2),
        'application/json'
      );
      showToast(t('msgJsonExported'));
    });

    $('#exportCsvBtn').addEventListener('click', exportCSV);
    $('#importJsonBtn').addEventListener('click', () => $('#importFileInput').click());

    $('#importFileInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!Array.isArray(data.accounts)) throw new Error('invalid');
        const ok = await askConfirm({
          title: t('msgImportTitle'),
          message: t('msgImportBody'),
          okText: t('msgImportOk'),
          danger: true,
        });
        if (!ok) return;

        if (Array.isArray(data.transactions)) {
          const base = defaultState();
          state = {
            ...base,
            ...data,
            currency: CURRENCY,
            salary: { ...base.salary, ...(data.salary || {}) },
            accounts: data.accounts.map(normalizeAccount),
            transactions: data.transactions,
            onboarded: true,
          };
        } else if (Array.isArray(data.expenses)) {
          state = { ...migrateV1(data), currency: CURRENCY, onboarded: true };
        } else {
          throw new Error('invalid');
        }
        save();
        closeSheet($('#settingsSheet'));
        showToast(t('msgImportDone'));
      } catch {
        showToast(t('errInvalidFile'));
      }
    });

    $('#resetDataBtn').addEventListener('click', async () => {
      const ok = await askConfirm({
        title: t('msgResetTitle'),
        message: t('msgResetBody'),
        okText: t('msgResetOk'),
        danger: true,
      });
      if (!ok) return;
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_KEY);
      state = defaultState();
      closeSheet($('#settingsSheet'));
      render();
    });

    $('#installPwaBtn').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      $('#installPwaBtn').hidden = true;
    });

    // Onboarding Events
    $('#onboardAddRowBtn').addEventListener('click', () => {
      onboardRows.push({ id: uid(), name: '', type: 'bank', balance: '' });
      renderOnboardRows();
    });

    $('#onboardAccountsList').addEventListener('input', (e) => {
      const nameIdx = e.target.dataset.obName;
      const balIdx = e.target.dataset.obBal;
      if (nameIdx !== undefined) onboardRows[Number(nameIdx)].name = e.target.value;
      if (balIdx !== undefined) onboardRows[Number(balIdx)].balance = e.target.value;
    });

    $('#onboardAccountsList').addEventListener('change', (e) => {
      const typeIdx = e.target.dataset.obType;
      if (typeIdx !== undefined) {
        onboardRows[Number(typeIdx)].type = e.target.value;
        renderOnboardRows();
      }
    });

    $('#onboardAccountsList').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-ob-del]');
      if (!delBtn || onboardRows.length <= 1) return;
      onboardRows.splice(Number(delBtn.dataset.obDel), 1);
      renderOnboardRows();
    });

    $('#onboardingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const accounts = [];
      for (const row of onboardRows) {
        const name = row.name.trim();
        const rawBal = parseAmount(row.balance);
        const hasAmt = Number.isFinite(rawBal) && rawBal !== 0;
        if (!name && !hasAmt) continue;
        const val = Number.isFinite(rawBal) ? round2(rawBal) : 0;
        const label = name || typeLabel(row.type);
        if (row.type === 'credit') {
          accounts.push(normalizeAccount({ id: uid(), name: label, type: 'credit', used: val, rare: false }));
        } else {
          accounts.push(normalizeAccount({ id: uid(), name: label, type: row.type, balance: val }));
        }
      }

      if (!accounts.length) {
        accounts.push(normalizeAccount({ id: uid(), name: t('starterCash'), type: 'cash', balance: 0 }));
      }

      const salAmt = parseAmount($('#onboardSalaryInput').value);
      const salary = Number.isFinite(salAmt) && salAmt > 0 ? round2(salAmt) : 0;
      const payday = Number($('#onboardPaydaySelect').value) || null;
      const firstLiquid = accounts.find((a) => a.type !== 'credit')?.id || accounts[0].id;

      state = {
        ...defaultState(),
        onboarded: true,
        currency: CURRENCY,
        accounts,
        salary: { amount: salary, payday, accountId: firstLiquid },
        cycleStart: new Date().toISOString(),
        lastAccountId: firstLiquid,
      };
      save();
      closeSheet($('#onboardingSheet'));
      showToast(t('msgOnboardDone'));
    });

    // PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (isOpen('settingsSheet')) $('#installPwaBtn').hidden = false;
    });
  }

  /* ===== Init ===== */
  function init() {
    I18N.applyDocLang();
    I18N.applyDomTranslations();
    applyTheme(getThemePref());
    fillPaydayOptions();
    bindEvents();
    render();

    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'add' && state.onboarded) {
      openExpenseSheet();
    }

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        const hadController = Boolean(navigator.serviceWorker.controller);
        let reloaded = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (hadController && !reloaded) {
            reloaded = true;
            location.reload();
          }
        });
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
          .then((reg) => reg.update().catch(() => {}))
          .catch(() => {});
      });
    }
  }

  init();
})();
