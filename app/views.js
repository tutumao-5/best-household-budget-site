// Page templates for Hearth Ledger. Each function returns the HTML for one
// hash route; main.js renders it and wires up the controls. All figures
// come from data.js through calc.js, never typed twice.

import { household, categories, groupLabels, goals, payoffExample } from './data.js';
import { money, pct1, planSummary, monthsToGoal, payoffSchedule } from './calc.js';
import { palette } from './charts.js';

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function layout(page, inner) {
  const links = [
    ['#/', 'Dashboard'],
    ['#/calculator', 'Calculator'],
    ['#/planner', 'Planner'],
    ['#/goals', 'Goals'],
    ['#/guide', 'Guide'],
  ];
  const nav = links
    .map(([href, label]) => `<a href="${href}"${page === href ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('');
  return `
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="#/"><span class="brand-mark" aria-hidden="true">${houseSvg()}</span> Hearth Ledger</a>
    <nav class="site-nav" aria-label="Sections">${nav}</nav>
  </div>
</header>
<main class="wrap">${inner}</main>
<footer class="site-footer">
  <div class="wrap">
    <p><strong>Hearth Ledger</strong> — a household budget planner that runs entirely in your browser. Your figures never leave this device.</p>
    <p>Example household: ${escape(household.name)}, ${escape(household.month)}. Figures are an illustration, not financial advice.</p>
  </div>
</footer>`;
}

function houseSvg() {
  return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3 2.5 11h2.6v9h5.4v-6h3v6h5.4v-9h2.6L12 3Z" fill="currentColor"/></svg>`;
}

function hero(summary) {
  const verdict =
    summary.leftToAssign >= 0
      ? `Every dollar has a job — ${money(summary.leftToAssign)} left to assign.`
      : `Over budget by ${money(-summary.leftToAssign)} — trim a want or two.`;
  return `
<section class="hero">
  <p class="kicker">${escape(household.month)} · ${escape(household.name)}</p>
  <h1>Know where every dollar goes.</h1>
  <p class="lede">Hearth Ledger turns ${escape(household.name.toLowerCase())}’s paycheque into a plan: needs covered, wants kept in check, and ${money(summary.groups.savings)} a month moving toward the future. ${verdict}</p>
  <div class="stat-grid">
    <div class="stat"><span class="stat-label">Take-home pay</span><span class="stat-value">${money(summary.income)}</span><span class="stat-note">after tax, per month</span></div>
    <div class="stat"><span class="stat-label">Planned spending</span><span class="stat-value">${money(summary.planned)}</span><span class="stat-note">incl. ${money(summary.groups.savings)} savings</span></div>
    <div class="stat"><span class="stat-label">Spent so far</span><span class="stat-value">${money(summary.actual)}</span><span class="stat-note">${summary.overUnder >= 0 ? money(summary.overUnder) + ' over plan' : money(-summary.overUnder) + ' under plan'}</span></div>
    <div class="stat"><span class="stat-label">Left to assign</span><span class="stat-value">${money(summary.leftToAssign)}</span><span class="stat-note">unassigned income</span></div>
  </div>
</section>`;
}

function splitStrip(summary) {
  const rows = [
    ['Needs', summary.groups.needs, summary.pct.needs, 50, '#1e4d3a'],
    ['Wants', summary.groups.wants, summary.pct.wants, 30, '#c96f4a'],
    ['Savings', summary.groups.savings, summary.pct.savings, 20, '#d9a441'],
  ];
  const bars = rows
    .map(
      ([label, amount, pct, target, colour]) => `
    <div class="split-row">
      <span class="split-label">${label} <b>${money(amount)}</b></span>
      <div class="split-track"><div class="split-fill" style="width:${Math.min(100, pct)}%;background:${colour}"></div></div>
      <span class="split-pct">${pct1(pct)} <em>target ${target}%</em></span>
    </div>`,
    )
    .join('');
  return `
<section class="card">
  <h2>The 50 / 30 / 20 split</h2>
  <p>Needs take ${pct1(summary.pct.needs)} of pay here — above the 50% target, which is normal for a family with childcare costs. Wants sit at ${pct1(summary.pct.wants)} and savings at ${pct1(summary.pct.savings)}.</p>
  ${bars}
  <p class="card-link"><a href="#/guide">How the 50/30/20 rule works →</a></p>
</section>`;
}

export function dashboard() {
  const summary = planSummary(household.income, categories);
  const legend = categories
    .map(
      (category, index) => `
    <li><span class="dot" style="background:${palette[index % palette.length]}"></span>${escape(category.label)} <b>${money(category.planned)}</b></li>`,
    )
    .join('');
  const over = categories
    .filter((category) => category.actual > category.planned)
    .sort((a, b) => b.actual - b.planned - (a.actual - a.planned));
  const overRows = over
    .map(
      (category) => `
    <li><span>${escape(category.label)}</span><span>${money(category.actual)} spent vs ${money(category.planned)} planned</span><b class="over">+${money(category.actual - category.planned)}</b></li>`,
    )
    .join('');
  const goalRows = goals
    .map((goal) => {
      const done = Math.round((goal.saved / goal.target) * 100);
      return `<li><span>${escape(goal.label)}</span><div class="mini-track"><div class="mini-fill" style="width:${done}%"></div></div><b>${done}%</b></li>`;
    })
    .join('');
  return layout(
    '#/',
    `
${hero(summary)}
<div class="two-col">
  <section class="card">
    <h2>Where the plan goes</h2>
    <canvas id="donut" width="640" height="320" aria-label="Donut chart of planned spending by category"></canvas>
    <ul class="legend">${legend}</ul>
  </section>
  <section class="card">
    <h2>Over budget this month</h2>
    ${over.length ? `<ul class="over-list">${overRows}</ul>` : '<p>Nothing is over budget. Nice work.</p>'}
    <p>Groceries and dining out are the two leaks to watch — together they are ${money(48 + 46)} over plan. A weekly meal plan usually closes most of that gap.</p>
    <h2 class="subhead">Savings goals at a glance</h2>
    <ul class="goal-mini">${goalRows}</ul>
    <p class="card-link"><a href="#/goals">See all goals →</a></p>
  </section>
</div>
<div class="two-col">
  ${splitStrip(summary)}
  <section class="card">
    <h2>Start here</h2>
    <ol class="steps">
      <li><a href="#/calculator"><strong>Run the calculator</strong></a> — type in your pay and spending, see your savings rate instantly.</li>
      <li><a href="#/planner"><strong>Check the month</strong></a> — planned vs actual, category by category.</li>
      <li><a href="#/goals"><strong>Set a goal</strong></a> — pick a target and a monthly amount, see the finish date.</li>
      <li><a href="#/guide"><strong>Read the guide</strong></a> — the 50/30/20 rule, and how to clear a card balance faster.</li>
    </ol>
  </section>
</div>`,
  );
}

export function calculator(state) {
  const income = state.income;
  const cats = categories.map((category) => ({
    ...category,
    planned: state.amounts[category.id] ?? category.planned,
  }));
  const summary = planSummary(income, cats);
  const rate = income > 0 ? (summary.groups.savings / income) * 100 : 0;
  const verdict =
    summary.leftToAssign < 0
      ? `You are ${money(-summary.leftToAssign)} over your income. Cut ${money(-summary.leftToAssign)} from wants first — dining out and fun are the usual suspects.`
      : rate >= 20
        ? `Strong plan: you save ${pct1(rate)} of your pay and still have ${money(summary.leftToAssign)} unassigned.`
        : rate >= 10
          ? `Workable plan: you save ${pct1(rate)} of your pay. Aim for 20% — even ${money(100)} more a month adds up to ${money(1200)} a year.`
          : `Tight plan: only ${pct1(rate)} goes to savings. Look at wants first, then see if a bill can be renegotiated.`;
  const inputs = cats
    .map(
      (category) => `
    <label class="calc-row">
      <span>${escape(category.label)} <em>${escape(category.group)}</em></span>
      <span class="money-input">$<input type="number" min="0" step="10" inputmode="numeric" data-category="${category.id}" value="${category.planned}" aria-label="${escape(category.label)} planned amount"></span>
    </label>`,
    )
    .join('');
  return layout(
    '#/calculator',
    `
<section class="page-head">
  <p class="kicker">Interactive tool</p>
  <h1>Budget calculator</h1>
  <p class="lede">Type in your monthly take-home pay and what you plan to spend. Everything below updates as you type — no sign-up, nothing leaves this page.</p>
</section>
<div class="two-col calc-layout">
  <section class="card">
    <label class="income-row">
      <span>Monthly take-home pay</span>
      <span class="money-input big">$<input type="number" min="0" step="50" inputmode="numeric" id="income-input" value="${income}" aria-label="Monthly take-home pay"></span>
    </label>
    <div class="calc-actions">
      <button type="button" id="load-example">Load the Alvarez example</button>
      <button type="button" id="apply-503020">Apply 50 / 30 / 20</button>
      <button type="button" id="reset-calc">Reset</button>
    </div>
    <h2 class="subhead">Planned spending</h2>
    <div class="calc-inputs">${inputs}</div>
    <p class="fineprint">Figures save on this device only. <button type="button" class="link-button" id="clear-saved">Clear saved figures</button></p>
  </section>
  <section class="card results" aria-live="polite">
    <h2>Your plan, live</h2>
    <div class="result-grid">
      <div class="result"><span>Planned total</span><b id="r-planned">${money(summary.planned)}</b></div>
      <div class="result"><span>Savings</span><b id="r-savings">${money(summary.groups.savings)}</b></div>
      <div class="result"><span>Left to assign</span><b id="r-left" class="${summary.leftToAssign < 0 ? 'over' : ''}">${money(summary.leftToAssign)}</b></div>
      <div class="result"><span>Savings rate</span><b id="r-rate">${pct1(rate)}</b></div>
    </div>
    <canvas id="donut" width="640" height="300" aria-label="Donut chart of your planned spending"></canvas>
    <ul class="legend" id="calc-legend">${cats
      .map(
        (category, index) =>
          `<li><span class="dot" style="background:${palette[index % palette.length]}"></span>${escape(category.label)} <b>${money(category.planned)}</b></li>`,
      )
      .join('')}</ul>
    <p class="verdict" id="r-verdict">${verdict}</p>
    <div class="split-mini">
      <span>Needs ${pct1(summary.pct.needs)}</span><span>Wants ${pct1(summary.pct.wants)}</span><span>Savings ${pct1(summary.pct.savings)}</span>
    </div>
  </section>
</div>`,
  );
}

export function planner(state) {
  const cats = categories.map((category) => ({
    ...category,
    actual: state.actuals[category.id] ?? category.actual,
  }));
  const summary = planSummary(household.income, cats);
  const rows = cats
    .map((category) => {
      const diff = category.actual - category.planned;
      const used = category.planned > 0 ? Math.min(100, (category.actual / category.planned) * 100) : 0;
      const badge = diff > 0 ? `<b class="over">+${money(diff)} over</b>` : diff < 0 ? `<b class="under">${money(-diff)} under</b>` : `<b>on plan</b>`;
      return `
    <tr data-row="${category.id}">
      <td><strong>${escape(category.label)}</strong><span class="row-note">${escape(category.note)}</span></td>
      <td class="num">${money(category.planned)}</td>
      <td class="num"><span class="money-input small">$<input type="number" min="0" step="5" inputmode="numeric" data-actual="${category.id}" value="${category.actual}" aria-label="${escape(category.label)} actual spending"></span></td>
      <td><div class="bar-track"><div class="bar-fill ${diff > 0 ? 'bar-over' : ''}" style="width:${used}%"></div></div><span class="bar-pct">${Math.round(used)}%</span></td>
      <td class="num" data-badge>${badge}</td>
    </tr>`;
    })
    .join('');
  return layout(
    '#/planner',
    `
<section class="page-head">
  <p class="kicker">${escape(household.month)} · ${escape(household.name)}</p>
  <h1>November planner</h1>
  <p class="lede">Planned vs actual, category by category. Edit the “actual” column as spending lands — the totals and the verdict update straight away, and your edits save on this device.</p>
</section>
<section class="card">
  <div class="stat-grid three">
    <div class="stat"><span class="stat-label">Planned</span><span class="stat-value" id="p-planned">${money(summary.planned)}</span></div>
    <div class="stat"><span class="stat-label">Spent so far</span><span class="stat-value" id="p-actual">${money(summary.actual)}</span></div>
    <div class="stat"><span class="stat-label">Difference</span><span class="stat-value ${summary.overUnder > 0 ? 'over-text' : ''}" id="p-diff">${summary.overUnder >= 0 ? '+' : '−'}${money(Math.abs(summary.overUnder))}</span><span class="stat-note" id="p-diff-note">${summary.overUnder > 0 ? 'over plan — watch dining and groceries' : 'under plan'}</span></div>
  </div>
  <div class="table-scroll">
  <table class="plan-table">
    <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th>Used</th><th class="num">Status</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><td><strong>Total</strong></td><td class="num"><strong id="t-planned">${money(summary.planned)}</strong></td><td class="num"><strong id="t-actual">${money(summary.actual)}</strong></td><td></td><td class="num"><strong id="t-diff">${summary.overUnder >= 0 ? '+' : '−'}${money(Math.abs(summary.overUnder))}</strong></td></tr></tfoot>
  </table>
  </div>
  <h2 class="subhead">Planned vs actual, at a glance</h2>
  <p>Green is the plan, blue is on or under it, terracotta is over it.</p>
  <canvas id="plan-bars" width="900" height="380" aria-label="Bar chart comparing planned and actual spending by category"></canvas>
  <p class="fineprint">Left after all spending: <strong id="p-left">${money(summary.leftAfterActual)}</strong> of ${money(summary.income)} pay. Anything left at month-end rolls into the emergency fund.</p>
</section>`,
  );
}

export function goalsPage(state) {
  const cards = goals
    .map((goal) => {
      const monthly = state.monthly[goal.id] ?? goal.monthly;
      const months = monthsToGoal(goal.target, goal.saved, monthly);
      const done = Math.min(100, Math.round((goal.saved / goal.target) * 100));
      const remaining = goal.target - goal.saved;
      const finish =
        months === Infinity
          ? 'Add a monthly amount to see a finish date.'
          : months === 0
            ? 'Done — fully funded.'
            : `About ${months} month${months === 1 ? '' : 's'} to go at ${money(monthly)} a month.`;
      return `
    <article class="card goal-card">
      <h2>${escape(goal.label)}</h2>
      <p>${escape(goal.note)}</p>
      <p class="goal-numbers"><b>${money(goal.saved)}</b> saved of <b>${money(goal.target)}</b> · <b>${money(remaining)}</b> to go</p>
      <div class="goal-track"><div class="goal-fill" style="width:${done}%"></div></div>
      <p class="goal-pct">${done}% funded</p>
      <label class="goal-monthly">Monthly contribution <span class="money-input">$<input type="number" min="0" step="10" inputmode="numeric" data-goal="${goal.id}" value="${monthly}" aria-label="${escape(goal.label)} monthly contribution"></span></label>
      <p class="goal-finish">${finish}</p>
    </article>`;
    })
    .join('');
  return layout(
    '#/goals',
    `
<section class="page-head">
  <p class="kicker">Three goals, one household</p>
  <h1>Savings goals</h1>
  <p class="lede">Every goal has a target, a monthly amount and a finish date. Change the monthly amount and the finish date moves — that is the whole trick of saving: small, regular, automatic.</p>
</section>
<div class="goal-grid">${cards}</div>
<section class="card">
  <h2>How the household funds them</h2>
  <p>The three monthly contributions add up to ${money(goals.reduce((sum, goal) => sum + (state.monthly[goal.id] ?? goal.monthly), 0))} — inside the ${money(1000)} a month the budget sets aside for savings. The rest goes to the emergency fund first, because a buffer is what keeps a surprise car repair from becoming card debt.</p>
</section>`,
  );
}

export function guide(state) {
  const base = payoffSchedule(payoffExample.balance, payoffExample.apr, state.payment);
  const extra = payoffSchedule(payoffExample.balance, payoffExample.apr, state.payment + 100);
  const monthsSaved = base.months === Infinity ? '—' : String(base.months - extra.months);
  const interestSaved = base.interest === Infinity ? '—' : money(base.interest - extra.interest);
  return layout(
    '#/guide',
    `
<section class="page-head">
  <p class="kicker">Plain-English guide</p>
  <h1>How to run a household budget</h1>
  <p class="lede">No jargon, no spreadsheets you dread opening. Five steps, one evening, then ten minutes a week to keep it true.</p>
</section>
<div class="two-col">
<section class="card">
  <h2>The 50 / 30 / 20 rule</h2>
  <p>Split take-home pay three ways: <strong>50% needs</strong> (rent, groceries, transport, bills, childcare), <strong>30% wants</strong> (eating out, fun, streaming, holidays) and <strong>20% savings and debt payoff</strong>. It is a compass, not a law — a family paying city rent and childcare will run needs above 50%, like the Alvarez household at 68%, and that is fine as long as savings still gets its share.</p>
  <h2 class="subhead">Five steps, one evening</h2>
  <ol class="steps">
    <li><strong>Write down take-home pay.</strong> The number that actually lands, not the salary on paper.</li>
    <li><strong>List last month’s spending</strong> from bank statements — all of it, including the small stuff.</li>
    <li><strong>Sort it into needs, wants and savings.</strong> Be honest about the wants; that is where the money hides.</li>
    <li><strong>Give every dollar a job</strong> before the month starts — use the <a href="#/calculator">calculator</a> and keep the total at or under your pay.</li>
    <li><strong>Check in weekly, ten minutes.</strong> Update the <a href="#/planner">planner</a>; move money between categories instead of overspending silently.</li>
  </ol>
</section>
<section class="card">
  <h2>Payoff simulator: clear a card faster</h2>
  <p>The household owes <strong>${money(payoffExample.balance)}</strong> on a store card at <strong>${payoffExample.apr}% APR</strong>. Paying the same amount every month, how long does it take — and what does an extra $100 a month buy?</p>
  <label class="sim-row">Monthly payment <span class="money-input">$<input type="number" min="25" step="10" inputmode="numeric" id="payoff-payment" value="${state.payment}" aria-label="Monthly card payment"></span></label>
  <div class="sim-grid">
    <div class="sim-box"><span>At ${money(state.payment)} / month</span><b>${base.months === Infinity ? 'never — payment below interest' : base.months + ' months'}</b><span>interest paid: ${base.interest === Infinity ? '—' : money(base.interest)}</span></div>
    <div class="sim-box highlight"><span>At ${money(state.payment + 100)} / month</span><b>${extra.months === Infinity ? 'never' : extra.months + ' months'}</b><span>interest paid: ${extra.interest === Infinity ? '—' : money(extra.interest)}</span></div>
  </div>
  <p class="verdict">An extra $100 a month clears the card <strong>${monthsSaved} months sooner</strong> and saves <strong>${interestSaved}</strong> in interest.</p>
  <h2 class="subhead">Three habits that actually stick</h2>
  <ul class="tips">
    <li><strong>Pay yourself first:</strong> move savings out on payday, before spending starts.</li>
    <li><strong>One fun budget, not five:</strong> a single “fun” pot beats a dozen little rules nobody follows.</li>
    <li><strong>Meal-plan the week:</strong> the Alvarez household’s two biggest leaks are groceries and dining out — a plan closes both.</li>
  </ul>
</section>
</div>`,
  );
}
