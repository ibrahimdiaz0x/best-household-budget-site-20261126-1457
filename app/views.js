// Hearth & Ledger — the pages. Each view is a function of the household
// state that returns HTML; main.js drops it into #app and wires the
// controls. Nothing here fetches anything: every number comes from data.js
// or from the household's own edits, kept in localStorage.

import { CATEGORIES, HOUSEHOLD, MONTH_LABELS, SAVINGS_PLAN, HISTORY } from './data.js';
import { money, moneyCents } from './charts.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function catOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: 'Other', color: '#9a938a', note: '' };
}
export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.transactions[state.month] || []) out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}
export function incomeTotal(state) {
  return (state.income[state.month] || []).reduce((s, x) => s + x.amount, 0);
}
export function spentTotal(state) {
  return (state.transactions[state.month] || []).reduce((s, x) => s + x.amount, 0);
}
function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function txRow(t) {
  const c = catOf(t.category);
  return `<tr>
    <td>${fmtDate(t.date)}</td>
    <td><strong>${esc(t.payee)}</strong><br><span class="muted small">${esc(t.note || '')}</span></td>
    <td class="hide-phone"><span class="cat-dot" style="background:${c.color}"></span>${c.label}</td>
    <td class="hide-phone">${esc(t.member)}</td>
    <td class="num money">−${moneyCents(t.amount)}</td>
    <td class="num"><button class="btn btn-danger btn-small" type="button" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
  </tr>`;
}

export function viewDashboard(state) {
  const income = incomeTotal(state);
  const spent = spentTotal(state);
  const left = income - spent;
  const byCat = spentByCategory(state);
  const budgets = state.budgets[state.month];
  const over = CATEGORIES.filter((c) => byCat[c.id] > budgets[c.id]);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const recent = [...(state.transactions[state.month] || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const topCats = [...CATEGORIES].map((c) => ({ ...c, spent: byCat[c.id] })).sort((a, b) => b.spent - a.spent).slice(0, 5);
  const monthName = MONTH_LABELS[state.month];

  return `
  <h1>Good evening, Marlowes — ${monthName}</h1>
  <p class="lede">Here is where the household stands: what came in, what went out, what is still due, and how the savings goals are doing. Everything below is live — add a purchase and the totals move.</p>
  ${over.length ? `<div class="notice warn" role="status"><strong>Over budget:</strong> ${over.map((c) => `${c.label} is ${money(byCat[c.id] - budgets[c.id])} over its ${money(budgets[c.id])} budget`).join('; ')}. <a href="#/budgets">Adjust the budgets</a> or trim a little this week.</div>` : `<div class="notice" role="status"><strong>On track:</strong> every category is inside its budget for ${monthName}. Nice work.</div>`}
  <div class="grid grid-4">
    <div class="card stat good"><div class="label">Income in</div><div class="value">${money(income)}</div><div class="sub">${(state.income[state.month] || []).length} payments this month</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value">${money(spent)}</div><div class="sub">${money(Math.max(0, left))} left of what came in</div></div>
    <div class="card stat ${left >= 0 ? 'good' : 'bad'}"><div class="label">Left over</div><div class="value">${money(left)}</div><div class="sub">${money(SAVINGS_PLAN.monthly)} of it goes to savings</div></div>
    <div class="card stat ${unpaid.length ? 'warn' : 'good'}"><div class="label">Bills still to pay</div><div class="value">${money(unpaidTotal)}</div><div class="sub">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} unpaid · <a href="#/bills">see them</a></div></div>
  </div>

  <div class="grid grid-2 section">
    <section class="card" aria-label="Spending by category">
      <h2>Where the money went <a class="more" href="#/transactions">All transactions →</a></h2>
      <canvas class="chart" id="donutChart" data-chart="donut" role="img" aria-label="Donut chart of spending by category"></canvas>
      <div class="legend">${topCats.map((c) => `<span><span class="cat-dot" style="background:${c.color}"></span>${c.label} ${money(c.spent)}</span>`).join('')}</div>
    </section>
    <section class="card" aria-label="Budget check">
      <h2>Budget check <a class="more" href="#/budgets">Edit budgets →</a></h2>
      ${topCats.map((c) => {
        const pct = budgets[c.id] ? Math.min(100, Math.round((c.spent / budgets[c.id]) * 100)) : 0;
        const cls = c.spent > budgets[c.id] ? 'red' : pct > 85 ? 'amber' : '';
        return `<div class="budget-row"><div class="cat">${c.label}<small>${money(c.spent)} of ${money(budgets[c.id])}</small></div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
        <div class="nums">${pct}%<small>${c.spent > budgets[c.id] ? 'over by ' + money(c.spent - budgets[c.id]) : money(budgets[c.id] - c.spent) + ' left'}</small></div></div>`;
      }).join('')}
    </section>
  </div>

  <div class="grid grid-2 section">
    <section class="card" aria-label="Recent spending">
      <h2>Recent spending <a class="more" href="#/transactions">See all →</a></h2>
      <table><thead><tr><th>Date</th><th>What</th><th class="hide-phone">Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((t) => `<tr><td>${fmtDate(t.date)}</td><td><strong>${esc(t.payee)}</strong><br><span class="muted small">${esc(t.note || '')}</span></td><td class="hide-phone"><span class="cat-dot" style="background:${catOf(t.category).color}"></span>${catOf(t.category).label}</td><td class="num money">−${moneyCents(t.amount)}</td></tr>`).join('')}</tbody></table>
    </section>
    <section class="card" aria-label="Savings goals">
      <h2>Savings goals <a class="more" href="#/goals">All goals →</a></h2>
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div class="goal"><div><strong>${esc(g.name)}</strong><br><span class="muted small">${esc(g.note)}</span></div>
        <div class="goal-amounts">${money(g.saved)}<small>of ${money(g.target)} · ${pct}%</small></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
      }).join('')}
      <p class="small muted" style="margin-top:12px">Emergency fund first — the household rule is to fill it before the trip fund gets anything extra.</p>
    </section>
  </div>`;
}

export function viewTransactions(state, filter) {
  const all = [...(state.transactions[state.month] || [])];
  const q = (filter.q || '').toLowerCase();
  let list = all.filter((t) =>
    (filter.cat === 'all' || t.category === filter.cat) &&
    (filter.member === 'all' || t.member === filter.member) &&
    (!q || t.payee.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q)));
  list.sort((a, b) => filter.sort === 'old' ? a.date.localeCompare(b.date)
    : filter.sort === 'high' ? b.amount - a.amount
    : filter.sort === 'low' ? a.amount - b.amount
    : b.date.localeCompare(a.date));
  const total = list.reduce((s, t) => s + t.amount, 0);

  return `
  <h1>Transactions — ${MONTH_LABELS[state.month]}</h1>
  <p class="lede">Every dollar out, in one list. Search it, filter it by who spent it or what it was for, add a new purchase, or delete a mistake. The totals on the dashboard update the moment you do.</p>
  <div class="toolbar">
    <label class="field"><span>Search</span><input type="text" id="txSearch" placeholder="Shop, note, anything…" value="${esc(filter.q)}"></label>
    <label class="field"><span>Category</span><select id="txCat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filter.cat === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
    <label class="field"><span>Who</span><select id="txMember"><option value="all">Everyone</option>${['Maya', 'Dan', 'June', 'Leo', 'Household'].map((m) => `<option ${filter.member === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    <label class="field"><span>Sort by</span><select id="txSort">
      <option value="new" ${filter.sort === 'new' ? 'selected' : ''}>Newest first</option>
      <option value="old" ${filter.sort === 'old' ? 'selected' : ''}>Oldest first</option>
      <option value="high" ${filter.sort === 'high' ? 'selected' : ''}>Largest amount</option>
      <option value="low" ${filter.sort === 'low' ? 'selected' : ''}>Smallest amount</option>
    </select></label>
    <button class="btn btn-primary" type="button" data-action="open-add">+ Add transaction</button>
    <button class="btn btn-ghost" type="button" data-action="export-csv">Export CSV</button>
  </div>
  <section class="card">
    <h2><span>${list.length} transaction${list.length === 1 ? '' : 's'} · <span class="money">${moneyCents(total)}</span> spent</span></h2>
    ${list.length ? `<table><thead><tr><th>Date</th><th>What</th><th class="hide-phone">Category</th><th class="hide-phone">Who</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${list.map(txRow).join('')}</tbody></table>`
    : `<p class="muted">Nothing matches that filter. <button class="linklike" type="button" data-action="clear-filter">Clear the filters</button> and try again.</p>`}
  </section>
  <dialog id="addTxDialog"><form method="dialog" id="addTxForm" class="dialog-body">
    <h2>Add a transaction</h2>
    <div class="form-grid">
      <label class="field"><span>Date</span><input type="date" name="date" value="2026-11-27" required></label>
      <label class="field"><span>Amount ($)</span><input type="number" name="amount" min="0.01" step="0.01" placeholder="42.50" required></label>
      <label class="field wide"><span>Where / what</span><input type="text" name="payee" placeholder="GreenBasket Market" maxlength="80" required></label>
      <label class="field"><span>Category</span><select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
      <label class="field"><span>Who spent it</span><select name="member">${['Maya', 'Dan', 'June', 'Leo', 'Household'].map((m) => `<option>${m}</option>`).join('')}</select></label>
      <label class="field wide"><span>Note (optional)</span><input type="text" name="note" placeholder="Weekly shop" maxlength="120"></label>
    </div>
    <div class="dialog-actions"><button class="btn btn-ghost" type="button" data-action="close-dialog">Cancel</button><button class="btn btn-primary" type="submit">Add it</button></div>
  </form></dialog>`;
}

export function viewBudgets(state) {
  const budgets = state.budgets[state.month];
  const byCat = spentByCategory(state);
  const totalBudget = Object.values(budgets).reduce((s, x) => s + x, 0);
  const totalSpent = spentTotal(state);

  return `
  <h1>Budgets — ${MONTH_LABELS[state.month]}</h1>
  <p class="lede">A plan for every category, set at the start of the month over Sunday coffee. Type a new number and it saves straight away — the dashboard, the reports and the over-budget warning all follow it.</p>
  <div class="grid grid-3">
    <div class="card stat"><div class="label">Planned spending</div><div class="value">${money(totalBudget)}</div><div class="sub">Across ${CATEGORIES.length} categories</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value">${money(totalSpent)}</div><div class="sub">${Math.round((totalSpent / totalBudget) * 100)}% of the plan used</div></div>
    <div class="card stat ${totalSpent <= totalBudget ? 'good' : 'bad'}"><div class="label">Plan left</div><div class="value">${money(totalBudget - totalSpent)}</div><div class="sub">${totalSpent <= totalBudget ? 'Inside the plan' : 'Over the plan — see below'}</div></div>
  </div>
  <section class="card section">
    <h2>Monthly budgets <button class="btn btn-ghost btn-small" type="button" data-action="reset-budgets">Reset to the household plan</button></h2>
    ${CATEGORIES.map((c) => {
      const spent = byCat[c.id];
      const pct = budgets[c.id] ? Math.round((spent / budgets[c.id]) * 100) : 0;
      const cls = spent > budgets[c.id] ? 'red' : pct > 85 ? 'amber' : '';
      return `<div class="budget-row">
        <div class="cat"><span class="cat-dot" style="background:${c.color}"></span>${c.label}<small>${c.note}</small></div>
        <div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, pct)}%"></div></div>
        <div class="small muted" style="margin-top:4px">${money(spent)} spent · ${pct}% used · ${spent > budgets[c.id] ? '<span class="neg">over by ' + money(spent - budgets[c.id]) + '</span>' : money(budgets[c.id] - spent) + ' left'}</div></div>
        <div class="nums"><label class="small muted">Budget $<input type="number" min="0" step="10" value="${budgets[c.id]}" data-budget-cat="${c.id}" aria-label="${c.label} budget"></label></div>
      </div>`;
    }).join('')}
  </section>
  <section class="card section">
    <h2>How the household sets a budget</h2>
    <ul class="checklist">
      <li><strong>Fixed first:</strong> mortgage, insurance and the savings transfer are set before anything fun is planned.</li>
      <li><strong>Groceries from the real average:</strong> the last three months averaged ${money(693)} a week, so the monthly figure is built from that, not a wish.</li>
      <li><strong>One fun pot:</strong> dining out and streaming share one idea — if dinner runs over, the film night stays home.</li>
      <li><strong>Review on the 1st:</strong> whatever is left in a category rolls into the emergency fund, it never just disappears.</li>
    </ul>
  </section>`;
}

export function viewBills(state) {
  const today = 27; // the household checks the bills on the 27th
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);

  function billRow(b) {
    const status = b.paid
      ? `<span class="pill green">Paid ${b.paidOn ? '· ' + b.paidOn.slice(5) : ''}</span>`
      : b.dueDay < today ? `<span class="pill red">Overdue</span>`
      : b.dueDay - today <= 3 ? `<span class="pill amber">Due in ${b.dueDay - today} day${b.dueDay - today === 1 ? '' : 's'}</span>`
      : `<span class="pill grey">Due ${MONTH_LABELS[state.month].split(' ')[0].slice(0, 3)} ${b.dueDay}</span>`;
    return `<div class="bill-row">
      <div class="bill-name">${esc(b.name)}<small>${esc(b.note)}${b.autopay ? ' · Autopay on' : ' · Pay by hand'}</small></div>
      <div class="bill-amount">${moneyCents(b.amount)}<br>${status}</div>
      <div class="bill-actions">${b.paid
        ? `<button class="btn btn-ghost btn-small" type="button" data-action="unpay-bill" data-id="${b.id}">Mark unpaid</button>`
        : `<button class="btn btn-primary btn-small" type="button" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`}</div>
    </div>`;
  }

  return `
  <h1>Bills — ${MONTH_LABELS[state.month]}</h1>
  <p class="lede">Everything the household owes, with its due day. Mark a bill paid the moment the money leaves the account and it moves to the paid list — and the dashboard's "still to pay" figure drops with it.</p>
  <div class="grid grid-3">
    <div class="card stat warn"><div class="label">Still to pay</div><div class="value">${money(unpaidTotal)}</div><div class="sub">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} open</div></div>
    <div class="card stat good"><div class="label">Already paid</div><div class="value">${money(paidTotal)}</div><div class="sub">${paid.length} bill${paid.length === 1 ? '' : 's'} settled</div></div>
    <div class="card stat"><div class="label">All bills this month</div><div class="value">${money(unpaidTotal + paidTotal)}</div><div class="sub">${state.bills.filter((b) => b.autopay).length} on autopay</div></div>
  </div>
  <section class="card section"><h2>To pay</h2>
    ${unpaid.length ? unpaid.map(billRow).join('') : '<p class="muted">Everything is paid — the household is clear for the rest of the month. 🎉</p>'}
  </section>
  <section class="card section"><h2>Paid</h2>
    ${paid.length ? paid.map(billRow).join('') : '<p class="muted">Nothing paid yet this month.</p>'}
    <p style="margin-top:14px"><button class="btn btn-ghost" type="button" data-action="open-add-bill">+ Add a bill</button></p>
  </section>
  <dialog id="addBillDialog"><form method="dialog" id="addBillForm" class="dialog-body">
    <h2>Add a bill</h2>
    <div class="form-grid">
      <label class="field wide"><span>Bill name</span><input type="text" name="name" placeholder="Water — City Water Dept." maxlength="80" required></label>
      <label class="field"><span>Amount ($)</span><input type="number" name="amount" min="0.01" step="0.01" placeholder="64.10" required></label>
      <label class="field"><span>Due day of month</span><input type="number" name="dueDay" min="1" max="31" value="15" required></label>
      <label class="field wide"><span>Note (optional)</span><input type="text" name="note" placeholder="Varies with the season" maxlength="120"></label>
      <label class="field"><span>Autopay?</span><select name="autopay"><option value="no">No — pay by hand</option><option value="yes">Yes — autopay on</option></select></label>
    </div>
    <div class="dialog-actions"><button class="btn btn-ghost" type="button" data-action="close-dialog">Cancel</button><button class="btn btn-primary" type="submit">Add bill</button></div>
  </form></dialog>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">The things the household is saving for, biggest first in spirit if not in dollars. Add money whenever there is a little spare — even $25 moves the bar — and watch the date it will be done shift closer.</p>
  <div class="grid grid-3">
    <div class="card stat good"><div class="label">Saved across all goals</div><div class="value">${money(totalSaved)}</div><div class="sub">of ${money(totalTarget)} in total</div></div>
    <div class="card stat"><div class="label">Monthly savings transfer</div><div class="value">${money(SAVINGS_PLAN.monthly)}</div><div class="sub">${SAVINGS_PLAN.note}</div></div>
    <div class="card stat"><div class="label">Closest to done</div><div class="value">${Math.max(...state.goals.map((g) => Math.round((g.saved / g.target) * 100)))}%</div><div class="sub">${state.goals.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0].name}</div></div>
  </div>
  <section class="card section"><h2>All goals</h2>
    ${state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const left = g.target - g.saved;
      return `<div class="goal">
        <div><strong>${esc(g.name)}</strong><br><span class="muted small">${esc(g.note)}</span></div>
        <div class="goal-amounts">${money(g.saved)}<small>of ${money(g.target)} · ${pct}%</small></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        <div class="goal-actions"><span class="small muted">${left > 0 ? money(left) + ' to go' : 'Fully funded — well done!'}</span>
        <button class="btn btn-amber btn-small" type="button" data-action="open-contribute" data-id="${g.id}">+ Add money</button></div>
      </div>`;
    }).join('')}
    <p style="margin-top:14px"><button class="btn btn-ghost" type="button" data-action="open-add-goal">+ New goal</button></p>
  </section>
  <dialog id="contributeDialog"><form method="dialog" id="contributeForm" class="dialog-body">
    <h2 id="contributeTitle">Add money</h2>
    <input type="hidden" name="goalId" id="contributeGoalId">
    <label class="field"><span>Amount ($)</span><input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
    <div class="dialog-actions"><button class="btn btn-ghost" type="button" data-action="close-dialog">Cancel</button><button class="btn btn-primary" type="submit">Add to goal</button></div>
  </form></dialog>
  <dialog id="addGoalDialog"><form method="dialog" id="addGoalForm" class="dialog-body">
    <h2>New savings goal</h2>
    <div class="form-grid">
      <label class="field wide"><span>Goal name</span><input type="text" name="name" placeholder="New bikes for the kids" maxlength="80" required></label>
      <label class="field"><span>Target ($)</span><input type="number" name="target" min="1" step="10" placeholder="500" required></label>
      <label class="field"><span>Already saved ($)</span><input type="number" name="saved" min="0" step="10" value="0"></label>
      <label class="field wide"><span>Note (optional)</span><input type="text" name="note" placeholder="Why this one matters" maxlength="120"></label>
    </div>
    <div class="dialog-actions"><button class="btn btn-ghost" type="button" data-action="close-dialog">Cancel</button><button class="btn btn-primary" type="submit">Create goal</button></div>
  </form></dialog>`;
}

export function viewReports(state) {
  const income = incomeTotal(state);
  const spent = spentTotal(state);
  const byCat = spentByCategory(state);
  const rows = [...CATEGORIES].map((c) => ({ ...c, spent: byCat[c.id], budget: state.budgets[state.month][c.id] }))
    .sort((a, b) => b.spent - a.spent);
  const avgSpent = Math.round(HISTORY.reduce((s, r) => s + r.spent, 0) / HISTORY.length);
  const bestMonth = HISTORY.slice().sort((a, b) => a.spent - b.spent)[0];
  return `
  <h1>Reports — ${MONTH_LABELS[state.month]}</h1>
  <p class="lede">Six months at a glance, and the month broken down by category. Green is money in, amber is money out — the gap between the two bars is what the household kept.</p>
  <div class="grid grid-3">
    <div class="card stat good"><div class="label">Kept this month</div><div class="value">${money(income - spent)}</div><div class="sub">${Math.round(((income - spent) / income) * 100)}% of income kept</div></div>
    <div class="card stat"><div class="label">Average month, last 6</div><div class="value">${money(avgSpent)}</div><div class="sub">spent per month, Jun–Nov 2026</div></div>
    <div class="card stat"><div class="label">Lightest month</div><div class="value">${money(bestMonth.spent)}</div><div class="sub">${bestMonth.month} — ${money(bestMonth.income - bestMonth.spent)} kept</div></div>
  </div>
  <section class="card section">
    <h2>Income vs spending, last 6 months <button class="btn btn-ghost btn-small" type="button" data-action="export-csv">Export this month (CSV)</button></h2>
    <canvas class="chart" id="barsChart" data-chart="bars" role="img" aria-label="Bar chart of income and spending for the last six months"></canvas>
    <div class="legend"><span><span class="cat-dot" style="background:#1e5c46"></span>Income</span><span><span class="cat-dot" style="background:#d98e2b"></span>Spending</span></div>
    <table style="margin-top:10px"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Kept</th></tr></thead>
    <tbody>${HISTORY.map((r) => `<tr><td>${r.month}</td><td class="num money pos">+${money(r.income)}</td><td class="num money">−${money(r.spent)}</td><td class="num money ${r.income - r.spent >= 0 ? 'pos' : 'neg'}">${money(r.income - r.spent)}</td></tr>`).join('')}</tbody></table>
  </section>
  <section class="card section">
    <h2>Where ${MONTH_LABELS[state.month]}'s money went</h2>
    <table><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left / over</th></tr></thead>
    <tbody>${rows.map((c) => `<tr><td><span class="cat-dot" style="background:${c.color}"></span>${c.label}</td><td class="num money">${money(c.budget)}</td><td class="num money">${money(c.spent)}</td><td class="num money ${c.spent > c.budget ? 'neg' : 'pos'}">${c.spent > c.budget ? '−' + money(c.spent - c.budget) : '+' + money(c.budget - c.spent)}</td></tr>`).join('')}</tbody></table>
    <p class="small muted" style="margin-top:10px">Utilities ran over this month — the cold snap in week two pushed the heating bill up ${money(61.50)}. The household covered it from the dining-out pot rather than from savings.</p>
  </section>`;
}

export function viewPlanner(state) {
  const income = incomeTotal(state);
  const spent = spentTotal(state);
  return `
  <h1>Budget planner</h1>
  <p class="lede">Try a month on for size before you live it. Move the sliders and the 50 / 30 / 20 rule — half for needs, a third for wants, a fifth for savings — redraws itself around your numbers.</p>
  <section class="card">
    <h2>Your month, in numbers</h2>
    <div class="form-grid">
      <label class="field"><span>Monthly take-home pay ($)</span><input type="number" id="planIncome" min="0" step="50" value="${income}"></label>
      <label class="field"><span>Must-pay costs — rent, bills, food ($)</span><input type="number" id="planNeeds" min="0" step="50" value="${Math.round(spent * 0.72)}"></label>
      <label class="field"><span>Fun money you would like ($)</span><input type="number" id="planWants" min="0" step="25" value="900"></label>
      <label class="field"><span>Monthly savings target ($)</span><input type="number" id="planSave" min="0" step="50" value="${SAVINGS_PLAN.monthly}"></label>
    </div>
    <div id="planResult"></div>
    <p class="small muted">This month the Marlowes actually took home ${money(income)} and spent ${money(spent)} — the sliders start from their real numbers.</p>
  </section>
  <section class="card section">
    <h2>The 50 / 30 / 20 rule, in plain words</h2>
    <ul class="checklist">
      <li><strong>50% needs:</strong> rent, power, water, groceries, transport, insurance — the things that keep the house running.</li>
      <li><strong>30% wants:</strong> dinners out, films, holidays, the new game — the things that make the month fun.</li>
      <li><strong>20% savings:</strong> the emergency fund first, then the goals. Paid to yourselves on payday, before the fun starts.</li>
      <li><strong>If needs are over 50%:</strong> that is normal with a mortgage — trim wants first, never savings, and review the grocery shop before anything else.</li>
    </ul>
  </section>`;
}

export function viewAbout(state) {
  return `
  <h1>About Hearth &amp; Ledger</h1>
  <p class="lede">A budget site for one ordinary household — Maya and Dan Marlowe, June (9) and Leo (6), in a three-bedroom house in Maplewood — built so that keeping the budget takes minutes a week, not a Sunday afternoon.</p>
  <div class="grid grid-2">
    <section class="card"><h2>The household</h2>
      <dl class="kv">
        ${HOUSEHOLD.members.map((m) => `<dt>${esc(m.name)}</dt><dd>${esc(m.role)}</dd>`).join('')}
      </dl>
      <p class="small muted">Dan's salary arrives on the 1st; Maya's illustration work pays per project, so her months vary — October was ${money(1660)}, November ${money(1620)}.</p>
    </section>
    <section class="card"><h2>How it works</h2>
      <ul class="checklist">
        <li><strong>Dashboard</strong> — the month at a glance, with the over-budget warning up front.</li>
        <li><strong>Transactions</strong> — every purchase, searchable, with add, delete and CSV export.</li>
        <li><strong>Budgets</strong> — a plan per category; type a new number and it saves.</li>
        <li><strong>Bills</strong> — due days and autopay, mark paid as you go.</li>
        <li><strong>Goals</strong> — savings targets with a bar that moves when you add money.</li>
        <li><strong>Reports</strong> — six months of income against spending, and the month by category.</li>
        <li><strong>Planner</strong> — the 50 / 30 / 20 rule around your own numbers.</li>
      </ul>
    </section>
  </div>
  <section class="card section"><h2>Your data stays yours</h2>
  <p>There is no account and no server: the figures live in this browser's own storage, on this device, and nowhere else. Use <strong>Reset demo data</strong> in the footer any time to put the Marlowe figures back the way they started. The site makes no network requests at all — it works on a plane, in the garden, or anywhere the Wi-Fi has given up.</p></section>`;
}
