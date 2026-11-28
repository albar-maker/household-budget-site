/* HomeBudget — data, state and rendering.
   Everything runs offline from these files. Figures are saved in the
   browser (localStorage) so the household's own numbers survive a reload.
   The first visit is seeded with a realistic example household, clearly
   labelled as example data, which the user can replace or reset. */

const STORE_KEY = 'homebudget-v1';
const MONTH_LABEL = 'November 2026';

const CATEGORIES = [
  'Housing',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining Out',
  'Entertainment',
  'Health',
  'Kids & School',
  'Subscriptions',
  'Clothing',
  'Other',
];

/* Example household: two adults, two children, one salary plus freelance
   work. All figures below are the example, checked 28 November 2026. */
const SAMPLE = {
  month: MONTH_LABEL,
  income: [
    { id: 'i1', date: '2026-11-03', desc: 'Salary — November', category: 'Salary', amount: 5200.0 },
    { id: 'i2', date: '2026-11-14', desc: 'Freelance design work', category: 'Freelance', amount: 650.0 },
  ],
  expenses: [
    { id: 'e1', date: '2026-11-01', desc: 'Monthly rent', category: 'Housing', amount: 1450.0 },
    { id: 'e2', date: '2026-11-02', desc: 'Electricity bill', category: 'Utilities', amount: 96.4 },
    { id: 'e3', date: '2026-11-04', desc: 'Weekly grocery shop', category: 'Groceries', amount: 142.3 },
    { id: 'e4', date: '2026-11-06', desc: 'Monthly bus pass', category: 'Transport', amount: 96.5 },
    { id: 'e5', date: '2026-11-07', desc: 'Family pizza night', category: 'Dining Out', amount: 48.2 },
    { id: 'e6', date: '2026-11-08', desc: 'Streaming subscription', category: 'Subscriptions', amount: 15.49 },
    { id: 'e7', date: '2026-11-10', desc: 'Weekly grocery shop', category: 'Groceries', amount: 118.75 },
    { id: 'e8', date: '2026-11-11', desc: 'Pharmacy — cold medicine', category: 'Health', amount: 32.8 },
    { id: 'e9', date: '2026-11-13', desc: 'School supplies', category: 'Kids & School', amount: 64.9 },
    { id: 'e10', date: '2026-11-14', desc: 'Internet bill', category: 'Utilities', amount: 59.99 },
    { id: 'e11', date: '2026-11-15', desc: 'Weekly grocery shop', category: 'Groceries', amount: 156.4 },
    { id: 'e12', date: '2026-11-17', desc: 'Takeaway dinner', category: 'Dining Out', amount: 38.6 },
    { id: 'e13', date: '2026-11-18', desc: 'Kids shoes', category: 'Clothing', amount: 89.99 },
    { id: 'e14', date: '2026-11-20', desc: 'Cinema tickets', category: 'Entertainment', amount: 28.0 },
    { id: 'e15', date: '2026-11-21', desc: 'Weekly grocery shop', category: 'Groceries', amount: 96.1 },
    { id: 'e16', date: '2026-11-22', desc: 'Water bill', category: 'Utilities', amount: 27.81 },
    { id: 'e17', date: '2026-11-24', desc: 'Dentist check-up', category: 'Health', amount: 87.2 },
    { id: 'e18', date: '2026-11-25', desc: 'Lunch out', category: 'Dining Out', amount: 34.5 },
    { id: 'e19', date: '2026-11-26', desc: 'Weekly grocery shop', category: 'Groceries', amount: 98.85 },
    { id: 'e20', date: '2026-11-27', desc: 'Music streaming', category: 'Subscriptions', amount: 12.99 },
    { id: 'e21', date: '2026-11-28', desc: 'Board game', category: 'Entertainment', amount: 29.99 },
    { id: 'e22', date: '2026-11-29', desc: 'Fuel', category: 'Transport', amount: 52.0 },
  ],
  budgets: {
    Housing: 1500,
    Groceries: 650,
    Utilities: 220,
    Transport: 160,
    'Dining Out': 180,
    Entertainment: 100,
    Health: 150,
    'Kids & School': 250,
    Subscriptions: 60,
    Clothing: 120,
    Other: 80,
  },
  savingsTarget: 800,
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 5000, saved: 3240, note: 'Six months of essentials, built month by month.' },
    { id: 'g2', name: 'Family holiday', target: 1800, saved: 720, note: 'A week at the coast next summer.' },
    { id: 'g3', name: 'New laptop', target: 1200, saved: 350, note: 'For freelance work — the old one is five years old.' },
  ],
};

/* ---------- state ---------- */

function freshState() {
  return JSON.parse(JSON.stringify(SAMPLE));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.expenses) && Array.isArray(parsed.income)) return parsed;
    }
  } catch (err) {
    /* A damaged save falls back to the example data. */
  }
  const state = freshState();
  saveState(state);
  return state;
}

function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

let state = loadState();

/* ---------- helpers ---------- */

function fmt(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function sum(list) {
  return list.reduce((acc, item) => acc + Number(item.amount || 0), 0);
}

function totalIncome() { return sum(state.income); }
function totalExpenses() { return sum(state.expenses); }
function balance() { return totalIncome() - totalExpenses(); }

function spentByCategory() {
  const out = {};
  CATEGORIES.forEach((c) => { out[c] = 0; });
  state.expenses.forEach((e) => {
    if (out[e.category] === undefined) out[e.category] = 0;
    out[e.category] += Number(e.amount);
  });
  return out;
}

function totalBudget() {
  return Object.values(state.budgets).reduce((a, b) => a + Number(b || 0), 0);
}

function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function nextId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}

/* ---------- shared rendering ---------- */

function renderMonthLabels() {
  document.querySelectorAll('[data-month]').forEach((n) => { n.textContent = state.month; });
}

function renderSummaryCards() {
  const income = totalIncome();
  const spent = totalExpenses();
  const left = balance();
  const saved = Math.max(0, left);
  const set = (id, value) => { const n = el(id); if (n) n.textContent = value; };
  set('sum-income', fmt(income));
  set('sum-spent', fmt(spent));
  set('sum-left', fmt(left));
  set('sum-saved', fmt(saved));
  const leftEl = el('sum-left');
  if (leftEl) leftEl.classList.toggle('negative', left < 0);
  const pct = income > 0 ? Math.round((spent / income) * 100) : 0;
  set('sum-spent-sub', pct + '% of income spent');
  set('sum-saved-sub', 'Savings target ' + fmt(state.savingsTarget) + ' / month');
}

function categoryBarRows() {
  const spent = spentByCategory();
  return CATEGORIES.map((cat) => {
    const budget = Number(state.budgets[cat] || 0);
    const used = spent[cat] || 0;
    const pct = budget > 0 ? Math.min(100, (used / budget) * 100) : 0;
    const over = budget > 0 && used > budget;
    const diff = budget - used;
    const cls = over ? 'over' : pct >= 85 ? 'warn' : '';
    const foot = over
      ? 'Over budget by ' + fmt(-diff)
      : fmt(diff) + ' left of ' + fmt(budget);
    return (
      '<div class="bar-row">' +
      '<div class="bar-head"><span class="cat">' + esc(cat) + '</span>' +
      '<span class="vals">' + fmt(used) + ' of ' + fmt(budget) + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
      '<div class="bar-foot ' + (over ? 'over' : 'under') + '">' + foot + '</div>' +
      '</div>'
    );
  }).join('');
}

function recentRows(limit) {
  const all = state.expenses
    .map((e) => ({ ...e, kind: 'expense' }))
    .concat(state.income.map((i) => ({ ...i, kind: 'income' })))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
  return all.map((t) => (
    '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
    '<td><span class="badge ' + (t.kind === 'income' ? 'income' : 'expense') + '">' +
    esc(t.category) + '</span></td>' +
    '<td class="num"><span class="' + (t.kind === 'income' ? 'pos' : 'neg') + '">' +
    (t.kind === 'income' ? '+' : '−') + fmt(t.amount) + '</span></td></tr>'
  )).join('');
}

/* ---------- page: dashboard ---------- */

function renderDashboard() {
  renderSummaryCards();
  const host = el('category-bars');
  if (host) host.innerHTML = categoryBarRows();
  const recent = el('recent-body');
  if (recent) recent.innerHTML = recentRows(8);
  const goalHost = el('goal-summary');
  if (goalHost) {
    goalHost.innerHTML = state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return '<div class="bar-row"><div class="bar-head"><span class="cat">' + esc(g.name) +
        '</span><span class="vals">' + fmt(g.saved) + ' of ' + fmt(g.target) + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="bar-foot">' + pct + '% saved</div></div>';
    }).join('');
  }
  /* Month-end pace: project this month's spending from the daily average
     so far, and compare it with the total planned budget. */
  const pace = el('pace-note');
  if (pace) {
    const daysInMonth = 30; /* November */
    const latest = state.expenses.reduce((m, e) => (e.date > m ? e.date : m), '2026-11-01');
    const day = Number(latest.slice(8, 10));
    const daily = day > 0 ? totalExpenses() / day : 0;
    const projected = daily * daysInMonth;
    const planned = totalBudget();
    const gap = planned - projected;
    pace.textContent = 'Pace check (as of ' + latest + '): spending about ' + fmt(daily) +
      ' a day, on pace for ' + fmt(projected) + ' by 30 November — ' +
      (gap >= 0 ? fmt(gap) + ' under the ' + fmt(planned) + ' planned budget.'
        : fmt(-gap) + ' over the ' + fmt(planned) + ' planned budget.');
  }
}

/* ---------- page: planner ---------- */

function renderPlanner() {
  renderSummaryCards();
  const host = el('planner-rows');
  if (host) host.innerHTML = categoryBarRows();
  const total = el('planner-total');
  if (total) {
    total.textContent = 'Planned spending ' + fmt(totalBudget()) + ' + savings target ' +
      fmt(state.savingsTarget) + ' = ' + fmt(totalBudget() + state.savingsTarget) +
      ' of ' + fmt(totalIncome()) + ' income.';
  }
  const form = el('budget-form');
  if (form && !form.dataset.built) {
    form.dataset.built = '1';
    const grid = el('budget-inputs');
    grid.innerHTML = CATEGORIES.map((cat) => (
      '<div><label for="budget-' + esc(cat) + '">' + esc(cat) + '</label>' +
      '<input type="number" min="0" step="1" id="budget-' + esc(cat) + '" name="' + esc(cat) +
      '" value="' + Number(state.budgets[cat] || 0) + '"></div>'
    )).join('') +
    '<div><label for="savings-target">Monthly savings target</label>' +
    '<input type="number" min="0" step="1" id="savings-target" name="__savings" value="' +
    Number(state.savingsTarget) + '"></div>';
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      CATEGORIES.forEach((cat) => {
        const input = el('budget-' + cat);
        if (input) state.budgets[cat] = Math.max(0, Number(input.value) || 0);
      });
      const sav = el('savings-target');
      if (sav) state.savingsTarget = Math.max(0, Number(sav.value) || 0);
      saveState(state);
      renderPlanner();
      const msg = el('budget-saved');
      if (msg) msg.textContent = 'Budget saved — totals updated above.';
    });
  }
}

/* ---------- page: transactions ---------- */

function txnRow(t, kind) {
  return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
    '<td><span class="badge ' + (kind === 'income' ? 'income' : 'expense') + '">' +
    esc(t.category) + '</span></td>' +
    '<td class="num"><span class="' + (kind === 'income' ? 'pos' : 'neg') + '">' +
    (kind === 'income' ? '+' : '−') + fmt(t.amount) + '</span></td>' +
    '<td><button class="danger" data-del="' + t.id + '" data-kind="' + kind + '">Delete</button></td></tr>';
}

function renderTransactions() {
  const q = (el('txn-search') ? el('txn-search').value : '').trim().toLowerCase();
  const cat = el('txn-cat') ? el('txn-cat').value : '';
  const kind = el('txn-kind') ? el('txn-kind').value : '';
  const all = state.expenses
    .map((e) => ({ ...e, kind: 'expense' }))
    .concat(state.income.map((i) => ({ ...i, kind: 'income' })))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .filter((t) => (!q || t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) &&
      (!cat || t.category === cat) && (!kind || t.kind === kind));
  const body = el('txn-body');
  const count = el('txn-count');
  if (count) count.textContent = all.length + ' transaction' + (all.length === 1 ? '' : 's') + ' shown';
  if (body) {
    body.innerHTML = all.length
      ? all.map((t) => txnRow(t, t.kind)).join('')
      : '<tr><td colspan="5" class="empty">No transactions match. Try clearing the search or a filter.</td></tr>';
    body.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.del;
        if (btn.dataset.kind === 'income') state.income = state.income.filter((x) => x.id !== id);
        else state.expenses = state.expenses.filter((x) => x.id !== id);
        saveState(state);
        renderTransactions();
        renderSummaryCards();
      });
    });
  }
  const form = el('add-form');
  if (form && !form.dataset.built) {
    form.dataset.built = '1';
    const catSel = el('add-category');
    const syncCats = () => {
      const type = el('add-type').value;
      const cats = type === 'income' ? ['Salary', 'Freelance', 'Other income'] : CATEGORIES;
      catSel.innerHTML = cats.map((c) => '<option>' + esc(c) + '</option>').join('');
    };
    el('add-type').addEventListener('change', syncCats);
    syncCats();
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const type = el('add-type').value;
      const desc = el('add-desc').value.trim();
      const amount = Number(el('add-amount').value);
      const date = el('add-date').value;
      const category = catSel.value;
      const err = el('add-error');
      if (!desc || !amount || amount <= 0 || !date) {
        if (err) err.textContent = 'Please fill in a description, a positive amount and a date.';
        return;
      }
      if (err) err.textContent = '';
      const item = { id: nextId(type === 'income' ? 'i' : 'e'), date, desc, category, amount };
      if (type === 'income') state.income.push(item); else state.expenses.push(item);
      saveState(state);
      form.reset();
      syncCats();
      renderTransactions();
      renderSummaryCards();
      const ok = el('add-ok');
      if (ok) ok.textContent = 'Added ' + desc + ' (' + fmt(amount) + ').';
    });
  }
}

/* ---------- page: goals ---------- */

function renderGoals() {
  renderSummaryCards();
  const host = el('goal-list');
  if (host) {
    host.innerHTML = state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const left = Math.max(0, g.target - g.saved);
      return '<div class="panel goal-card"><div class="goal-head"><h4>' + esc(g.name) + '</h4>' +
        '<span class="progress-big">' + pct + '%</span></div>' +
        '<p class="muted">' + esc(g.note) + '</p>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '<p class="muted">' + fmt(g.saved) + ' saved of ' + fmt(g.target) +
        (left > 0 ? ' — ' + fmt(left) + ' to go.' : ' — goal reached!') + '</p>' +
        '<div class="controls"><input type="number" min="1" step="1" placeholder="Amount to add" ' +
        'id="add-' + g.id + '" aria-label="Amount to add to ' + esc(g.name) + '">' +
        '<button class="small" data-goal="' + g.id + '">Add savings</button></div></div>';
    }).join('');
    host.querySelectorAll('[data-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = el('add-' + btn.dataset.goal);
        const amount = Number(input ? input.value : 0);
        if (!amount || amount <= 0) return;
        const goal = state.goals.find((g) => g.id === btn.dataset.goal);
        if (goal) {
          goal.saved = Math.min(goal.target, goal.saved + amount);
          saveState(state);
          renderGoals();
        }
      });
    });
  }
  const form = el('goal-form');
  if (form && !form.dataset.built) {
    form.dataset.built = '1';
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = el('goal-name').value.trim();
      const target = Number(el('goal-target').value);
      const saved = Number(el('goal-saved').value) || 0;
      const err = el('goal-error');
      if (!name || !target || target <= 0) {
        if (err) err.textContent = 'Please give the goal a name and a target above $0.';
        return;
      }
      if (err) err.textContent = '';
      state.goals.push({ id: nextId('g'), name, target, saved: Math.min(saved, target), note: '' });
      saveState(state);
      form.reset();
      renderGoals();
    });
  }
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const tot = el('goals-total');
  if (tot) tot.textContent = fmt(totalSaved) + ' saved across ' + state.goals.length +
    ' goals, of ' + fmt(totalTarget) + ' in targets.';
}

/* ---------- boot ---------- */

document.addEventListener('DOMContentLoaded', () => {
  renderMonthLabels();
  const page = document.body.dataset.page || 'dashboard';
  if (page === 'dashboard') renderDashboard();
  if (page === 'planner') renderPlanner();
  if (page === 'transactions') { renderSummaryCards(); renderTransactions(); }
  if (page === 'goals') renderGoals();
  const reset = el('reset-data');
  if (reset) {
    reset.addEventListener('click', () => {
      state = freshState();
      saveState(state);
      location.reload();
    });
  }
});
