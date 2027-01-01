/*
 * Cep Diyet Rehberim — Uygulama Mantığı
 * İçerik verisi data.js içindedir; bu dosya yalnızca davranış ve görünümü yönetir.
 * Durum (seçili sekme, tikler, su, filtreler) tarayıcıda localStorage ile saklanır.
 */
(function () {
  'use strict';

  const { recipeCategories, shopFilters, scenarios: SCENARIOS, recipes: RECIPES, shopItems: SHOP_ITEMS } = DIET_DATA;

  const STORAGE_KEY = 'cep_diyet_v1';
  const TABS = ['bugun', 'su', 'tarif', 'market', 'tansiyon'];
  const PACKABLE_FILTER = 'paketlenebilir';
  const RECIPE_FILTERS = recipeCategories.map(c => c.id).concat(PACKABLE_FILTER);
  const SHOP_FILTERS = shopFilters.map(s => s.id);
  const SHOP_IDS = new Set(SHOP_ITEMS.map(i => i.id));

  const ACTIVE_CONTROL = 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]';
  const INACTIVE_CONTROL = 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)]';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ESCAPE_MAP[ch]);
  }

  function loadState() {
    const fresh = {
      scenario: 1,
      checks: {},
      water: 0,
      shop: {},
      tab: 'bugun',
      recipeFilter: 'all',
      shopFilter: 'all'
    };

    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return fresh;

      const scenario = SCENARIOS[raw.scenario] ? Number(raw.scenario) : 1;

      // Kontroller senaryoya özeldir. Eski sürümdeki senaryosuz (s1, s2...) kayıtları
      // aktif senaryoya taşı; geçersiz/bozuk alanlar yüzünden uygulama çökmesin.
      const checks = {};
      if (raw.checks && typeof raw.checks === 'object') {
        Object.keys(raw.checks).forEach(k => {
          if (!raw.checks[k]) return;
          const key = k.includes(':') ? k : scenario + ':' + k;
          const [sc, id] = key.split(':');
          if (SCENARIOS[sc] && SCENARIOS[sc].some(item => String(item.id) === id)) {
            checks[key] = true;
          }
        });
      }

      const shop = {};
      if (raw.shop && typeof raw.shop === 'object') {
        Object.keys(raw.shop).forEach(k => {
          if (raw.shop[k] && SHOP_IDS.has(k)) shop[k] = true;
        });
      }

      const water = Number(raw.water);
      return {
        scenario,
        checks,
        water: Number.isFinite(water) ? Math.max(0, Math.round(water)) : 0,
        shop,
        tab: TABS.includes(raw.tab) ? raw.tab : 'bugun',
        recipeFilter: RECIPE_FILTERS.includes(raw.recipeFilter) ? raw.recipeFilter : 'all',
        shopFilter: SHOP_FILTERS.includes(raw.shopFilter) ? raw.shopFilter : 'all'
      };
    } catch (e) {
      return fresh;
    }
  }

  let state = loadState();
  let currentRecipeFilter = state.recipeFilter;
  let currentShopFilter = state.shopFilter;

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Gizli mod veya depolama kapalıysa uygulama bellekte çalışmaya devam eder.
    }
  }

  /* ---------------------------------------------------------------- Sekmeler */

  function showTab(name) {
    if (!TABS.includes(name)) name = 'bugun';

    $$('.tab-panel').forEach(panel => {
      panel.classList.toggle('hidden', panel.id !== 'tab-' + name);
    });

    $$('.tab-btn').forEach(btn => {
      const active = btn.dataset.tab === name;
      btn.className = 'tab-btn shrink-0 px-3 py-2 rounded-xl border whitespace-nowrap ' +
        (active ? ACTIVE_CONTROL : INACTIVE_CONTROL);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    state.tab = name;
    save();
  }

  /* ------------------------------------------------------------ Günlük plan */

  function dailyKey(id) {
    return state.scenario + ':' + id;
  }

  function setScenario(n) {
    const scenario = Number(n);
    if (!SCENARIOS[scenario]) return;
    state.scenario = scenario;
    save();
    renderDaily();
  }

  function resetToday() {
    state.checks = {};
    save();
    renderDaily();
  }

  function renderDaily() {
    Object.keys(SCENARIOS).forEach(key => {
      const btn = document.getElementById('sc-btn-' + key);
      if (!btn) return;
      const active = String(state.scenario) === String(key);
      btn.className = 'flex-1 py-2 px-2 rounded-xl border font-semibold ' +
        (active ? ACTIVE_CONTROL : INACTIVE_CONTROL);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const steps = SCENARIOS[state.scenario] || SCENARIOS[1] || [];
    const container = $('#daily-steps');

    container.innerHTML = steps.length
      ? steps.map(item => {
        const done = !!state.checks[dailyKey(item.id)];
        return `<label class="check-row flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] cursor-pointer ${done ? 'is-done opacity-60' : ''}">
          <input type="checkbox" data-daily-id="${esc(item.id)}" ${done ? 'checked' : ''} class="mt-1" />
          <span class="min-w-0 flex-1 space-y-0.5">
            <span class="block text-xs font-semibold text-[var(--link)]">${esc(item.time)}</span>
            <span class="daily-title block font-bold text-sm ${done ? 'line-through' : ''}">${esc(item.title)}</span>
            <span class="block text-xs text-[var(--muted-foreground)]">${esc(item.desc)}</span>
          </span>
        </label>`;
      }).join('')
      : '<p class="text-xs text-[var(--muted-foreground)] p-2">Bu senaryo için adım tanımlı değil.</p>';
  }

  function onDailyChange(event) {
    const cb = event.target.closest('input[data-daily-id]');
    if (!cb) return;

    const key = dailyKey(cb.dataset.dailyId);
    if (cb.checked) state.checks[key] = true;
    else delete state.checks[key];
    save();

    const row = cb.closest('.check-row');
    if (row) {
      row.classList.toggle('is-done', cb.checked);
      row.classList.toggle('opacity-60', cb.checked);
      const title = $('.daily-title', row);
      if (title) title.classList.toggle('line-through', cb.checked);
    }
  }

  /* ------------------------------------------------------------- Su sayacı */

  function addWater(ml) {
    const delta = Number(ml);
    if (!Number.isFinite(delta)) return;
    state.water = Math.max(0, (state.water || 0) + delta);
    save();
    renderWater();
  }

  function resetWater() {
    state.water = 0;
    save();
    renderWater();
  }

  function renderWater() {
    const w = state.water || 0;
    const pct = Math.min(100, Math.round((w / 3800) * 100));

    $('#water-total').textContent = w + ' ml';

    const bar = $('#water-bar');
    bar.style.width = pct + '%';
    if (bar.parentElement) bar.parentElement.setAttribute('aria-valuenow', String(pct));

    let msg;
    if (w >= 3800) msg = 'İdeal hedefe (3.8–4.0 L) ulaştın!';
    else if (w >= 3500) msg = 'Minimum taban (3.5 L) tamam! +' + (3800 - w) + ' ml ideal olur.';
    else msg = '3.5 L tabanı için ' + (3500 - w) + ' ml kaldı.';

    $('#water-status').textContent = msg;
  }

  /* ------------------------------------------------------- Filtre butonları */

  function renderFilterButtons() {
    $('#recipe-filters').innerHTML = recipeCategories.map(c =>
      `<button type="button" data-rf="${esc(c.id)}" class="rf-btn shrink-0 px-3 py-1.5 rounded-xl border whitespace-nowrap">${esc(c.label)}</button>`
    ).join('') + `<button type="button" data-rf="${PACKABLE_FILTER}" class="rf-btn shrink-0 px-3 py-1.5 rounded-xl border whitespace-nowrap">🍱 Paketlenebilir</button>`;

    $('#shop-filters').innerHTML = shopFilters.map(s =>
      `<button type="button" data-sf="${esc(s.id)}" class="sf-btn shrink-0 px-3 py-1.5 rounded-xl border whitespace-nowrap">${esc(s.label)}</button>`
    ).join('');
  }

  /* --------------------------------------------------------------- Tarifler */

  function filterRecipes(f) {
    if (!RECIPE_FILTERS.includes(f)) return;
    currentRecipeFilter = f;
    state.recipeFilter = f;
    save();
    renderRecipes();
  }

  function renderRecipes() {
    $$('.rf-btn').forEach(btn => {
      const active = btn.dataset.rf === currentRecipeFilter;
      btn.className = 'rf-btn shrink-0 px-3 py-1.5 rounded-xl border whitespace-nowrap ' +
        (active ? ACTIVE_CONTROL : INACTIVE_CONTROL);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const items = RECIPES.filter(r => {
      if (currentRecipeFilter === 'all') return true;
      if (currentRecipeFilter === PACKABLE_FILTER) return r.packable === true;
      return r.cat === currentRecipeFilter;
    });
    $('#recipes-list').innerHTML = items.length
      ? items.map(r => `
        <article class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-bold text-sm">${esc(r.title)}</h3>
            ${r.packable ? '<span class="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)] whitespace-nowrap">🍱 Paketlenebilir</span>' : ''}
          </div>
          <p class="text-xs font-semibold text-[var(--link)]">${esc(r.meta)}</p>
          <p class="text-xs text-[var(--muted-foreground)]"><strong class="text-[var(--foreground)]">Malzeme:</strong> ${esc(r.ing)}</p>
          <p class="text-xs text-[var(--muted-foreground)]"><strong class="text-[var(--foreground)]">Yapılış:</strong> ${esc(r.steps)}</p>
        </article>`).join('')
      : '<p class="text-xs text-[var(--muted-foreground)] p-2">Bu kategoride tarif bulunamadı.</p>';
  }

  /* -------------------------------------------------------------- Alışveriş */

  function filterShop(f) {
    if (!SHOP_FILTERS.includes(f)) return;
    currentShopFilter = f;
    state.shopFilter = f;
    save();
    renderShop();
  }

  function resetShop() {
    state.shop = {};
    save();
    renderShop();
  }

  function renderShop() {
    $$('.sf-btn').forEach(btn => {
      const active = btn.dataset.sf === currentShopFilter;
      btn.className = 'sf-btn shrink-0 px-3 py-1.5 rounded-xl border whitespace-nowrap ' +
        (active ? ACTIVE_CONTROL : INACTIVE_CONTROL);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const items = SHOP_ITEMS.filter(i => currentShopFilter === 'all' || i.store === currentShopFilter);
    $('#shop-list').innerHTML = items.length
      ? items.map(i => {
        const done = !!state.shop[i.id];
        return `<label class="check-row flex items-start gap-3 p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] cursor-pointer ${done ? 'is-done opacity-55' : ''}">
          <input type="checkbox" data-shop-id="${esc(i.id)}" ${done ? 'checked' : ''} class="mt-0.5" />
          <span class="min-w-0 flex-1">
            <span class="shop-name block text-sm font-semibold ${done ? 'line-through' : ''}">${esc(i.name)}</span>
            <span class="block text-xs text-[var(--muted-foreground)]">${esc(i.info)}</span>
          </span>
        </label>`;
      }).join('')
      : '<p class="text-xs text-[var(--muted-foreground)] p-2">Bu markette ürün bulunamadı.</p>';
  }

  function onShopChange(event) {
    const cb = event.target.closest('input[data-shop-id]');
    if (!cb) return;

    const id = cb.dataset.shopId;
    if (cb.checked) state.shop[id] = true;
    else delete state.shop[id];
    save();

    const row = cb.closest('.check-row');
    if (row) {
      row.classList.toggle('is-done', cb.checked);
      row.classList.toggle('opacity-55', cb.checked);
      const name = $('.shop-name', row);
      if (name) name.classList.toggle('line-through', cb.checked);
    }
  }

  /* ----------------------------------------------------------------- Olaylar */

  function bindEvents() {
    $('#tabs').addEventListener('click', event => {
      const btn = event.target.closest('.tab-btn[data-tab]');
      if (btn) showTab(btn.dataset.tab);
    });

    $('#reset-today').addEventListener('click', resetToday);

    $$('[data-scenario]').forEach(btn => {
      btn.addEventListener('click', () => setScenario(btn.dataset.scenario));
    });

    $$('[data-water]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.water === 'reset') resetWater();
        else addWater(btn.dataset.water);
      });
    });

    $('#recipe-filters').addEventListener('click', event => {
      const btn = event.target.closest('.rf-btn[data-rf]');
      if (btn) filterRecipes(btn.dataset.rf);
    });

    $('#shop-filters').addEventListener('click', event => {
      const btn = event.target.closest('.sf-btn[data-sf]');
      if (btn) filterShop(btn.dataset.sf);
    });

    $('#reset-shop').addEventListener('click', resetShop);
    $('#daily-steps').addEventListener('change', onDailyChange);
    $('#shop-list').addEventListener('change', onShopChange);
  }

  function init() {
    renderFilterButtons();
    bindEvents();
    showTab(state.tab);
    renderDaily();
    renderWater();
    renderRecipes();
    renderShop();
  }

  init();
})();
