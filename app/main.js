// Hearth & Ledger — the wiring. The router reads the hash, the views render
// the page, and one delegated listener handles every button, form and
// filter on the site. State lives in localStorage (see data.js); changing
// anything saves it and re-renders, so the dashboard always agrees with
// the page you are looking at.

import { loadState, saveState, resetState, MONTH_LABELS } from './data.js';
import { drawDonut, drawMonthBars, money, moneyCents } from './charts.js';
import {
  viewDashboard, viewTransactions, viewBudgets, viewBills, viewGoals,
  viewReports, viewPlanner, viewAbout, spentByCategory, incomeTotal, spentTotal,
} from './views.js';
import { CATEGORIES, HISTORY } from './data.js';

const app = document.getElementById('app');
const monthSelect = document.getElementById('monthSelect');
let state = loadState();
let txFilter = { q: '', cat: 'all', member: 'all', sort: 'new' };
let notice = '';

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function paintCharts() {
  const donut = document.querySelector('[data-chart="donut"]');
  if (donut) {
    const byCat = spentByCategory(state);
    drawDonut(donut, CATEGORIES.map((c) => ({ label: c.label, value: byCat[c.id] || 0, color: c.color })));
  }
  const bars = document.querySelector('[data-chart="bars"]');
  if (bars) drawMonthBars(bars, HISTORY);
}

function render() {
  const r = route();
  let html = '';
  if (r === 'transactions') html = viewTransactions(state, txFilter);
  else if (r === 'budgets') html = viewBudgets(state);
  else if (r === 'bills') html = viewBills(state);
  else if (r === 'goals') html = viewGoals(state);
  else if (r === 'reports') html = viewReports(state);
  else if (r === 'planner') html = viewPlanner(state);
  else if (r === 'about') html = viewAbout(state);
  else html = viewDashboard(state);
  app.innerHTML = (notice ? `<div class="notice" role="status">${notice}</div>` : '') + html;
  notice = '';
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === r);
  });
  monthSelect.value = state.month;
  paintCharts();
  if (r === 'planner') updatePlanner();
  document.title = `Hearth & Ledger — ${{ '': 'Dashboard', transactions: 'Transactions', budgets: 'Budgets', bills: 'Bills', goals: 'Goals', reports: 'Reports', planner: 'Planner', about: 'About' }[r] || 'Dashboard'} · Marlowe household`;
}

function keep() {
  saveState(state);
  render();
}

function download(filename, text, type = 'text/csv') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCsv() {
  const rows = [['Date', 'Payee', 'Category', 'Who', 'Note', 'Amount']];
  for (const t of state.transactions[state.month] || []) {
    rows.push([t.date, t.payee, t.category, t.member, t.note || '', t.amount.toFixed(2)]);
  }
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  download(`marlowe-${state.month}-transactions.csv`, csv);
  notice = `Exported ${rows.length - 1} transactions for ${MONTH_LABELS[state.month]} as a CSV file.`;
  render();
}

function updatePlanner() {
  const box = document.getElementById('planResult');
  if (!box) return;
  const read = (id) => Math.max(0, Number(document.getElementById(id)?.value || 0));
  const income = read('planIncome');
  const needs = read('planNeeds');
  const wants = read('planWants');
  const save = read('planSave');
  const total = needs + wants + save;
  const diff = income - total;
  const pct = (x) => (income > 0 ? Math.round((x / income) * 100) : 0);
  const verdict = diff < 0
    ? `<p><strong class="neg">This plan spends ${money(-diff)} more than the month brings in.</strong> Trim the wants first — a takeaway less a week is about ${money(50)} a month — and keep the savings line where it is if you can.</p>`
    : diff === 0
    ? `<p><strong>Exactly balanced.</strong> Every dollar has a job and nothing is left unplanned — a fine month, as long as nothing unexpected turns up.</p>`
    : `<p><strong class="pos">This plan leaves ${money(diff)} unassigned.</strong> The household rule: send it to the emergency fund the moment payday lands, before it can drift into takeaways.</p>`;
  box.innerHTML = `
    <div class="split">
      <div class="slice"><span class="muted small">NEEDS · ${pct(needs)}% of pay (rule: 50%)</span><strong>${money(needs)}</strong><span class="small ${pct(needs) <= 55 ? 'pos' : 'neg'}">${pct(needs) <= 55 ? 'Within reach of the rule' : 'Above the rule — look at the big fixed costs'}</span></div>
      <div class="slice"><span class="muted small">WANTS · ${pct(wants)}% of pay (rule: 30%)</span><strong>${money(wants)}</strong><span class="small ${pct(wants) <= 35 ? 'pos' : 'neg'}">${pct(wants) <= 35 ? 'Within reach of the rule' : 'Above the rule — the fun pot is generous'}</span></div>
      <div class="slice"><span class="muted small">SAVINGS · ${pct(save)}% of pay (rule: 20%)</span><strong>${money(save)}</strong><span class="small ${pct(save) >= 15 ? 'pos' : 'neg'}">${pct(save) >= 15 ? 'A solid savings habit' : 'Below the rule — even $50 more helps'}</span></div>
    </div>
    <p style="margin-top:12px">Planned out: <strong class="money">${money(total)}</strong> of <strong class="money">${money(income)}</strong> coming in.</p>
    ${verdict}`;
}

// ---- Controls: one listener for clicks, one for form submits, and the
// filter inputs re-render the transaction list as you type. ----
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'open-add') document.getElementById('addTxDialog')?.showModal();
  else if (action === 'open-add-bill') document.getElementById('addBillDialog')?.showModal();
  else if (action === 'open-add-goal') document.getElementById('addGoalDialog')?.showModal();
  else if (action === 'close-dialog') el.closest('dialog')?.close();
  else if (action === 'export-csv') exportCsv();
  else if (action === 'clear-filter') { txFilter = { q: '', cat: 'all', member: 'all', sort: 'new' }; render(); }
  else if (action === 'reset-budgets') {
    const fresh = resetState();
    state.budgets = fresh.budgets;
    notice = 'Budgets reset to the household plan for both months.';
    keep();
  } else if (action === 'delete-tx') {
    const list = state.transactions[state.month];
    const gone = list.find((t) => t.id === el.dataset.id);
    state.transactions[state.month] = list.filter((t) => t.id !== el.dataset.id);
    notice = gone ? `Deleted “${gone.payee}” (${moneyCents(gone.amount)}).` : 'That transaction was already gone.';
    keep();
  } else if (action === 'pay-bill' || action === 'unpay-bill') {
    const bill = state.bills.find((b) => b.id === el.dataset.id);
    if (bill) {
      bill.paid = action === 'pay-bill';
      bill.paidOn = bill.paid ? state.month + '-27' : null;
      notice = bill.paid ? `Marked “${bill.name}” paid (${moneyCents(bill.amount)}).` : `Marked “${bill.name}” unpaid again.`;
      keep();
    }
  } else if (action === 'open-contribute') {
    const goal = state.goals.find((g) => g.id === el.dataset.id);
    if (goal) {
      document.getElementById('contributeGoalId').value = goal.id;
      document.getElementById('contributeTitle').textContent = `Add money to ${goal.name}`;
      document.getElementById('contributeDialog')?.showModal();
    }
  }
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'addTxForm') {
    const tx = {
      id: 'u' + Date.now().toString(36),
      date: String(data.get('date') || state.month + '-27'),
      payee: String(data.get('payee') || '').trim(),
      category: String(data.get('category') || 'other'),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      member: String(data.get('member') || 'Household'),
      note: String(data.get('note') || '').trim(),
    };
    if (!tx.payee || !(tx.amount > 0)) return;
    state.transactions[state.month].push(tx);
    notice = `Added “${tx.payee}” (${moneyCents(tx.amount)}) to ${MONTH_LABELS[state.month]}.`;
    form.closest('dialog')?.close();
    keep();
  } else if (form.id === 'addBillForm') {
    const bill = {
      id: 'b' + Date.now().toString(36),
      name: String(data.get('name') || '').trim(),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      dueDay: Math.min(31, Math.max(1, Number(data.get('dueDay')) || 15)),
      autopay: String(data.get('autopay')) === 'yes',
      paid: false, paidOn: null,
      note: String(data.get('note') || '').trim() || 'Added by the household',
    };
    if (!bill.name || !(bill.amount > 0)) return;
    state.bills.push(bill);
    notice = `Added the bill “${bill.name}” (${moneyCents(bill.amount)}, due day ${bill.dueDay}).`;
    form.closest('dialog')?.close();
    keep();
  } else if (form.id === 'addGoalForm') {
    const goal = {
      id: 'g' + Date.now().toString(36),
      name: String(data.get('name') || '').trim(),
      target: Math.max(1, Number(data.get('target')) || 1),
      saved: Math.max(0, Number(data.get('saved')) || 0),
      note: String(data.get('note') || '').trim() || 'A new household goal',
    };
    if (!goal.name) return;
    state.goals.push(goal);
    notice = `Created the goal “${goal.name}” — target ${money(goal.target)}.`;
    form.closest('dialog')?.close();
    keep();
  } else if (form.id === 'contributeForm') {
    const goal = state.goals.find((g) => g.id === String(data.get('goalId')));
    const amount = Math.max(0, Number(data.get('amount')) || 0);
    if (goal && amount > 0) {
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      notice = `Added ${money(amount)} to “${goal.name}” — now at ${money(goal.saved)} of ${money(goal.target)}.`;
    }
    form.closest('dialog')?.close();
    keep();
  }
});

// ---- Filters, budget edits, planner inputs, month switcher, reset. ----
document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'txSearch') { txFilter.q = el.value; renderKeepFocus('txSearch'); }
  else if (el.id === 'planIncome' || el.id === 'planNeeds' || el.id === 'planWants' || el.id === 'planSave') updatePlanner();
  else if (el.matches('[data-budget-cat]')) {
    const value = Math.max(0, Number(el.value) || 0);
    state.budgets[state.month][el.dataset.budgetCat] = value;
    saveState(state);
    // Refresh the spent/left text on this row without losing the cursor.
    const row = el.closest('.budget-row');
    if (row) {
      const spent = (state.transactions[state.month] || []).filter((t) => t.category === el.dataset.budgetCat).reduce((s, t) => s + t.amount, 0);
      const note = row.querySelector('.small.muted');
      if (note) note.innerHTML = `${money(spent)} spent · ${value ? Math.round((spent / value) * 100) : 0}% used · ${spent > value ? '<span class="neg">over by ' + money(spent - value) + '</span>' : money(value - spent) + ' left'}`;
      const fill = row.querySelector('.bar-fill');
      if (fill) {
        fill.style.width = `${value ? Math.min(100, Math.round((spent / value) * 100)) : 0}%`;
        fill.className = 'bar-fill' + (spent > value ? ' red' : spent / value > 0.85 ? ' amber' : '');
      }
    }
  }
});

function renderKeepFocus(id) {
  const pos = document.getElementById(id)?.selectionStart ?? null;
  render();
  const back = document.getElementById(id);
  if (back && pos !== null) { back.focus(); back.setSelectionRange(pos, pos); }
}

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'txCat') { txFilter.cat = el.value; render(); }
  else if (el.id === 'txMember') { txFilter.member = el.value; render(); }
  else if (el.id === 'txSort') { txFilter.sort = el.value; render(); }
  else if (el.matches('[data-budget-cat]')) {
    const value = Math.max(0, Number(el.value) || 0);
    state.budgets[state.month][el.dataset.budgetCat] = value;
    notice = `Budget saved — the ${el.dataset.budgetCat} budget for ${MONTH_LABELS[state.month]} is now ${money(value)}.`;
    keep();
  }
});

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  txFilter = { q: '', cat: 'all', member: 'all', sort: 'new' };
  saveState(state);
  render();
});

document.getElementById('resetDemo').addEventListener('click', () => {
  state = resetState();
  txFilter = { q: '', cat: 'all', member: 'all', sort: 'new' };
  notice = 'Demo data reset — the Marlowe figures are back to how they started.';
  render();
});

window.addEventListener('hashchange', render);
render();
