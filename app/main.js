// Hearth Ledger: hash router and page wiring. Views render the HTML;
// this file decides which page shows, draws the charts, and keeps the
// calculator, planner, goals and payoff simulator live as values change.
//
//   #/                dashboard
//   #/calculator      budget calculator
//   #/planner         November planner
//   #/goals           savings goals
//   #/guide           how-to guide + payoff simulator
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { household, categories, goals, payoffExample } from './data.js';
import { drawDonut, drawBars, palette } from './charts.js';
import { money, pct1, planSummary, monthsToGoal, payoffSchedule } from './calc.js';
import { load, save } from './storage.js';
import { dashboard, calculator, planner, goalsPage, guide } from './views.js';

const app = document.getElementById('app');

function savedAmounts() {
  const stored = load('calculator', null);
  const amounts = {};
  for (const category of categories) amounts[category.id] = category.planned;
  if (stored && typeof stored === 'object') {
    for (const category of categories) {
      if (Number.isFinite(Number(stored.amounts?.[category.id]))) amounts[category.id] = Number(stored.amounts[category.id]);
    }
    if (Number.isFinite(Number(stored.income))) return { income: Number(stored.income), amounts };
  }
  return { income: household.income, amounts };
}

function savedActuals() {
  const stored = load('planner', null);
  const actuals = {};
  for (const category of categories) actuals[category.id] = category.actual;
  if (stored && typeof stored === 'object') {
    for (const category of categories) {
      if (Number.isFinite(Number(stored[category.id]))) actuals[category.id] = Number(stored[category.id]);
    }
  }
  return actuals;
}

function savedGoalMonthly() {
  const stored = load('goals', null);
  const monthly = {};
  for (const goal of goals) monthly[goal.id] = goal.monthly;
  if (stored && typeof stored === 'object') {
    for (const goal of goals) {
      if (Number.isFinite(Number(stored[goal.id]))) monthly[goal.id] = Number(stored[goal.id]);
    }
  }
  return monthly;
}

function drawDashboardDonut() {
  const canvas = document.getElementById('donut');
  if (!canvas) return;
  const summary = planSummary(household.income, categories);
  drawDonut(
    canvas,
    categories.map((category) => ({ label: category.label, value: category.planned })),
    'planned',
    money(summary.planned),
  );
}

function renderCalculator(state) {
  app.innerHTML = calculator(state);
  const canvas = document.getElementById('donut');
  const legend = document.getElementById('calc-legend');
  const refresh = () => {
    const cats = categories.map((category) => ({
      ...category,
      planned: state.amounts[category.id] ?? category.planned,
    }));
    const summary = planSummary(state.income, cats);
    const rate = state.income > 0 ? (summary.groups.savings / state.income) * 100 : 0;
    document.getElementById('r-planned').textContent = money(summary.planned);
    document.getElementById('r-savings').textContent = money(summary.groups.savings);
    const left = document.getElementById('r-left');
    left.textContent = money(summary.leftToAssign);
    left.classList.toggle('over', summary.leftToAssign < 0);
    document.getElementById('r-rate').textContent = pct1(rate);
    document.getElementById('r-verdict').textContent =
      summary.leftToAssign < 0
        ? `You are ${money(-summary.leftToAssign)} over your income. Cut ${money(-summary.leftToAssign)} from wants first — dining out and fun are the usual suspects.`
        : rate >= 20
          ? `Strong plan: you save ${pct1(rate)} of your pay and still have ${money(summary.leftToAssign)} unassigned.`
          : rate >= 10
            ? `Workable plan: you save ${pct1(rate)} of your pay. Aim for 20% — even ${money(100)} more a month adds up to ${money(1200)} a year.`
            : `Tight plan: only ${pct1(rate)} goes to savings. Look at wants first, then see if a bill can be renegotiated.`;
    drawDonut(
      canvas,
      cats.map((category) => ({ label: category.label, value: category.planned })),
      'planned',
      money(summary.planned),
    );
    legend.innerHTML = cats
      .map(
        (category, index) =>
          `<li><span class="dot" style="background:${palette[index % palette.length]}"></span>${category.label} <b>${money(category.planned)}</b></li>`,
      )
      .join('');
    save('calculator', { income: state.income, amounts: state.amounts });
  };
  document.getElementById('income-input').addEventListener('input', (event) => {
    state.income = Math.max(0, Number(event.target.value) || 0);
    refresh();
  });
  for (const input of app.querySelectorAll('[data-category]')) {
    input.addEventListener('input', (event) => {
      state.amounts[event.target.dataset.category] = Math.max(0, Number(event.target.value) || 0);
      refresh();
    });
  }
  document.getElementById('load-example').addEventListener('click', () => {
    state.income = household.income;
    for (const category of categories) state.amounts[category.id] = category.planned;
    renderCalculator(state);
  });
  document.getElementById('apply-503020').addEventListener('click', () => {
    const groups = { needs: 0, wants: 0, savings: 0 };
    for (const category of categories) groups[category.group] += category.planned;
    const scale = { needs: 0.5 / (groups.needs / state.income || 1), wants: 0.3 / (groups.wants / state.income || 1), savings: 0.2 / (groups.savings / state.income || 1) };
    for (const category of categories) {
      state.amounts[category.id] = Math.round(category.planned * scale[category.group]);
    }
    renderCalculator(state);
  });
  document.getElementById('reset-calc').addEventListener('click', () => {
    state.income = household.income;
    for (const category of categories) state.amounts[category.id] = category.planned;
    renderCalculator(state);
  });
  document.getElementById('clear-saved').addEventListener('click', () => {
    save('calculator', { income: household.income, amounts: Object.fromEntries(categories.map((c) => [c.id, c.planned])) });
    state.income = household.income;
    for (const category of categories) state.amounts[category.id] = category.planned;
    renderCalculator(state);
  });
  refresh();
}

function renderPlanner() {
  const state = { actuals: savedActuals() };
  app.innerHTML = planner(state);
  const drawChart = () => {
    const canvas = document.getElementById('plan-bars');
    if (canvas) {
      drawBars(
        canvas,
        categories.map((category) => ({ label: category.label, planned: category.planned, actual: state.actuals[category.id] })),
      );
    }
  };
  const update = () => {
    const cats = categories.map((category) => ({ ...category, actual: state.actuals[category.id] }));
    const summary = planSummary(household.income, cats);
    document.getElementById('p-planned').textContent = money(summary.planned);
    document.getElementById('p-actual').textContent = money(summary.actual);
    const diffEl = document.getElementById('p-diff');
    diffEl.textContent = (summary.overUnder >= 0 ? '+' : '−') + money(Math.abs(summary.overUnder));
    diffEl.classList.toggle('over-text', summary.overUnder > 0);
    document.getElementById('p-diff-note').textContent = summary.overUnder > 0 ? 'over plan — watch dining and groceries' : 'under plan';
    document.getElementById('t-planned').textContent = money(summary.planned);
    document.getElementById('t-actual').textContent = money(summary.actual);
    document.getElementById('t-diff').textContent = (summary.overUnder >= 0 ? '+' : '−') + money(Math.abs(summary.overUnder));
    document.getElementById('p-left').textContent = money(summary.leftAfterActual);
    for (const category of cats) {
      const row = app.querySelector(`[data-row="${category.id}"]`);
      if (!row) continue;
      const diff = category.actual - category.planned;
      const used = category.planned > 0 ? Math.min(100, (category.actual / category.planned) * 100) : 0;
      const fill = row.querySelector('.bar-fill');
      fill.style.width = used + '%';
      fill.classList.toggle('bar-over', diff > 0);
      row.querySelector('.bar-pct').textContent = Math.round(used) + '%';
      row.querySelector('[data-badge]').innerHTML =
        diff > 0 ? `<b class="over">+${money(diff)} over</b>` : diff < 0 ? `<b class="under">${money(-diff)} under</b>` : '<b>on plan</b>';
    }
    drawChart();
  };
  for (const input of app.querySelectorAll('[data-actual]')) {
    input.addEventListener('input', (event) => {
      state.actuals[event.target.dataset.actual] = Math.max(0, Number(event.target.value) || 0);
      save('planner', state.actuals);
      update();
    });
  }
  drawChart();
}

function renderGoals() {
  const state = { monthly: savedGoalMonthly() };
  app.innerHTML = goalsPage(state);
  for (const input of app.querySelectorAll('[data-goal]')) {
    input.addEventListener('input', (event) => {
      state.monthly[event.target.dataset.goal] = Math.max(0, Number(event.target.value) || 0);
      save('goals', state.monthly);
      const goal = goals.find((item) => item.id === event.target.dataset.goal);
      const months = monthsToGoal(goal.target, goal.saved, state.monthly[goal.id]);
      const finish = event.target.closest('.goal-card').querySelector('.goal-finish');
      finish.textContent =
        months === Infinity
          ? 'Add a monthly amount to see a finish date.'
          : months === 0
            ? 'Done — fully funded.'
            : `About ${months} month${months === 1 ? '' : 's'} to go at ${money(state.monthly[goal.id])} a month.`;
    });
  }
}

function renderGuide() {
  const state = { payment: payoffExample.payment };
  app.innerHTML = guide(state);
  const wire = (current) => {
    document.getElementById('payoff-payment').addEventListener('input', (event) => {
      current.payment = Math.max(25, Number(event.target.value) || 25);
      const base = payoffSchedule(payoffExample.balance, payoffExample.apr, current.payment);
      const extra = payoffSchedule(payoffExample.balance, payoffExample.apr, current.payment + 100);
      const boxes = app.querySelectorAll('.sim-box');
      if (boxes[0]) {
        boxes[0].querySelector('span').textContent = `At ${money(current.payment)} / month`;
        boxes[0].querySelector('b').textContent = base.months === Infinity ? 'never — payment below interest' : base.months + ' months';
        boxes[0].querySelectorAll('span')[1].textContent = 'interest paid: ' + (base.interest === Infinity ? '—' : money(base.interest));
      }
      if (boxes[1]) {
        boxes[1].querySelector('span').textContent = `At ${money(current.payment + 100)} / month`;
        boxes[1].querySelector('b').textContent = extra.months === Infinity ? 'never' : extra.months + ' months';
        boxes[1].querySelectorAll('span')[1].textContent = 'interest paid: ' + (extra.interest === Infinity ? '—' : money(extra.interest));
      }
      const verdict = app.querySelector('.verdict');
      if (verdict) {
        verdict.innerHTML = `An extra $100 a month clears the card <strong>${base.months - extra.months} months sooner</strong> and saves <strong>${money(base.interest - extra.interest)}</strong> in interest.`;
      }
    });
  };
  wire(state);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  if (hash.startsWith('#/calculator')) {
    renderCalculator(savedAmounts());
  } else if (hash.startsWith('#/planner')) {
    renderPlanner();
  } else if (hash.startsWith('#/goals')) {
    renderGoals();
  } else if (hash.startsWith('#/guide')) {
    renderGuide();
  } else {
    app.innerHTML = dashboard();
    drawDashboardDonut();
  }
  document.title =
    hash.startsWith('#/calculator')
      ? 'Budget calculator | Hearth Ledger'
      : hash.startsWith('#/planner')
        ? 'November planner | Hearth Ledger'
        : hash.startsWith('#/goals')
          ? 'Savings goals | Hearth Ledger'
          : hash.startsWith('#/guide')
            ? 'How to run a household budget | Hearth Ledger'
            : 'Hearth Ledger — Household budget planner';
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
