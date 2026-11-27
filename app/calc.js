// Pure budget math for Hearth Ledger. No DOM here, so the same functions
// drive the dashboard, the planner, the calculator and the guide's payoff
// simulator, and they are easy to check by hand.

export function sum(list, key) {
  return list.reduce((total, item) => total + (Number(item[key]) || 0), 0);
}

export function groupTotals(categories) {
  const groups = { needs: 0, wants: 0, savings: 0 };
  for (const category of categories) groups[category.group] += Number(category.planned) || 0;
  return groups;
}

// Split the plan into the 50/30/20 buckets: needs, wants, savings, plus
// whatever income is left unassigned.
export function planSummary(income, categories) {
  const planned = sum(categories, 'planned');
  const actual = sum(categories, 'actual');
  const groups = groupTotals(categories);
  const pct = (amount) => (income > 0 ? (amount / income) * 100 : 0);
  return {
    income,
    planned,
    actual,
    leftToAssign: income - planned,
    leftAfterActual: income - actual,
    overUnder: actual - planned,
    groups,
    pct: { needs: pct(groups.needs), wants: pct(groups.wants), savings: pct(groups.savings) },
  };
}

// Months to reach a savings goal at a fixed monthly contribution.
export function monthsToGoal(target, saved, monthly) {
  const remaining = target - saved;
  if (remaining <= 0) return 0;
  if (monthly <= 0) return Infinity;
  return Math.ceil(remaining / monthly);
}

// How many months a balance takes to clear at a fixed monthly payment,
// and the total interest paid. APR is an annual percentage rate.
export function payoffSchedule(balance, apr, payment) {
  const monthlyRate = apr / 100 / 12;
  let owed = balance;
  let months = 0;
  let interest = 0;
  if (payment <= 0 || payment <= owed * monthlyRate) return { months: Infinity, interest: Infinity, paid: Infinity };
  while (owed > 0 && months < 1200) {
    const monthInterest = owed * monthlyRate;
    interest += monthInterest;
    owed += monthInterest;
    const paid = Math.min(payment, owed);
    owed -= paid;
    months += 1;
  }
  return { months, interest: Math.round(interest), paid: balance + Math.round(interest) };
}

export function money(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

export function moneyExact(amount) {
  return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct1(value) {
  return (Math.round(value * 10) / 10).toFixed(1) + '%';
}
