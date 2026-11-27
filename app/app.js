// DealSleuth — renders the deal list and wires up search, filters and sort.
// All data lives in deals.js; nothing is fetched from the network.
import { DEALS, CHECKED_AT } from './deals.js';

const GBP_TO_USD = 1.32;
const VERDICT_ORDER = { 'new-low': 0, strong: 1, routine: 2 };
const VERDICT_LABEL = {
  'new-low': 'NEW LOW',
  strong: 'STRONG DEAL',
  routine: 'ROUTINE SALE',
};

const grid = document.getElementById('deal-grid');
const countEl = document.getElementById('result-count');
const searchInput = document.getElementById('search');
const categoryChips = document.getElementById('category-chips');
const storeSelect = document.getElementById('store-filter');
const discountSelect = document.getElementById('discount-filter');
const sortSelect = document.getElementById('sort');
const clearBtn = document.getElementById('clear-filters');

const CATEGORIES = [...new Set(DEALS.map((d) => d.category))].sort();
const STORES = [...new Set(DEALS.map((d) => d.store))].sort();

function money(deal, value) {
  const symbol = deal.currency === 'GBP' ? '£' : '$';
  const text = Number.isInteger(value) ? String(value) : value.toFixed(2);
  return symbol + text;
}

function discountPct(deal) {
  return Math.round(((deal.was - deal.sale) / deal.was) * 100);
}

function usdValue(deal, value) {
  return deal.currency === 'GBP' ? value * GBP_TO_USD : value;
}

function stateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: (params.get('q') || '').trim(),
    cat: params.get('cat') || 'All',
    store: params.get('store') || 'All',
    min: Number(params.get('min') || 0),
    sort: params.get('sort') || 'best',
  };
}

const state = stateFromUrl();

function buildControls() {
  // Category chips
  const allChip = chipButton('All', state.cat === 'All');
  categoryChips.append(allChip);
  for (const cat of CATEGORIES) {
    categoryChips.append(chipButton(cat, state.cat === cat));
  }
  // Store options
  for (const store of STORES) {
    const opt = document.createElement('option');
    opt.value = store;
    opt.textContent = store;
    storeSelect.append(opt);
  }
  storeSelect.value = state.store;
  discountSelect.value = String(state.min);
  sortSelect.value = state.sort;
  searchInput.value = state.q;
}

function chipButton(label, active) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip' + (active ? ' active' : '');
  btn.textContent = label;
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  btn.addEventListener('click', () => {
    state.cat = label;
    syncUrl();
    render();
  });
  return btn;
}

function syncUrl() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat !== 'All') params.set('cat', state.cat);
  if (state.store !== 'All') params.set('store', state.store);
  if (state.min) params.set('min', String(state.min));
  if (state.sort !== 'best') params.set('sort', state.sort);
  const query = params.toString();
  history.replaceState(null, '', query ? '?' + query : window.location.pathname);
}

function filteredDeals() {
  const q = state.q.toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat !== 'All' && d.category !== state.cat) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q && !(d.name + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const byDiscount = (a, b) => discountPct(b) - discountPct(a);
  const bySaving = (a, b) =>
    usdValue(b, b.was - b.sale) - usdValue(a, a.was - a.sale);
  const byPrice = (a, b) => usdValue(a, a.sale) - usdValue(b, b.sale);
  if (state.sort === 'discount') list = [...list].sort(byDiscount);
  else if (state.sort === 'saving') list = [...list].sort(bySaving);
  else if (state.sort === 'price') list = [...list].sort(byPrice);
  else {
    list = [...list].sort(
      (a, b) =>
        VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict] || byDiscount(a, b),
    );
  }
  return list;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML =
    '<div class="card-top">' +
    '<span class="category">' + escapeHtml(deal.category) + '</span>' +
    '<span class="verdict verdict-' + deal.verdict + '">' + VERDICT_LABEL[deal.verdict] + '</span>' +
    '</div>' +
    '<h2>' + escapeHtml(deal.name) + '</h2>' +
    '<p class="store">at <strong>' + escapeHtml(deal.store) + '</strong></p>' +
    '<p class="prices"><span class="sale">' + money(deal, deal.sale) + '</span> ' +
    '<span class="was">' + money(deal, deal.was) + '</span> ' +
    '<span class="off">−' + pct + '%</span></p>' +
    '<p class="save">You save ' + money(deal, +(deal.was - deal.sale).toFixed(2)) + '</p>' +
    '<p class="evidence">' + escapeHtml(deal.evidence) + '</p>' +
    '<p class="checked">Checked ' + CHECKED_AT + ' · Source: <a href="' + deal.sourceUrl + '" target="_blank" rel="noopener">' + escapeHtml(deal.source) + '</a> (checked ' + escapeHtml(deal.sourceChecked) + ')</p>' +
    '<a class="deal-link" href="' + deal.storeUrl + '" target="_blank" rel="noopener">View deal at ' + escapeHtml(deal.store) + ' →</a>';
  return card;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStats() {
  const total = DEALS.length;
  const newLows = DEALS.filter((d) => d.verdict === 'new-low').length;
  const maxOff = Math.max(...DEALS.map(discountPct));
  document.getElementById('stat-deals').textContent = total;
  document.getElementById('stat-stores').textContent = STORES.length;
  document.getElementById('stat-newlows').textContent = newLows;
  document.getElementById('stat-maxoff').textContent = '−' + maxOff + '%';
  document.getElementById('checked-line').textContent =
    'All ' + total + ' prices verified on Black Friday, ' + CHECKED_AT + '.';
}

function render() {
  const list = filteredDeals();
  grid.replaceChildren(...list.map(dealCard));
  countEl.textContent =
    list.length === DEALS.length
      ? 'Showing all ' + list.length + ' deals'
      : 'Showing ' + list.length + ' of ' + DEALS.length + ' deals';
  if (list.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No deals match those filters. Try clearing the search or lowering the minimum discount.';
    grid.append(empty);
  }
  // Refresh chip active states
  for (const chip of categoryChips.children) {
    const active = chip.textContent === state.cat;
    chip.classList.toggle('active', active);
    chip.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

searchInput.addEventListener('input', () => {
  state.q = searchInput.value.trim();
  syncUrl();
  render();
});
storeSelect.addEventListener('change', () => {
  state.store = storeSelect.value;
  syncUrl();
  render();
});
discountSelect.addEventListener('change', () => {
  state.min = Number(discountSelect.value);
  syncUrl();
  render();
});
sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  syncUrl();
  render();
});
clearBtn.addEventListener('click', () => {
  state.q = '';
  state.cat = 'All';
  state.store = 'All';
  state.min = 0;
  state.sort = 'best';
  searchInput.value = '';
  storeSelect.value = 'All';
  discountSelect.value = '0';
  sortSelect.value = 'best';
  syncUrl();
  render();
});

buildControls();
renderStats();
render();
