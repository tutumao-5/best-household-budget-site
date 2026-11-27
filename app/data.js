// Example household data for Hearth Ledger. Every figure on the site is
// derived from this one file, so the dashboard, planner and calculator
// always agree. The Alvarez household is fictional: two adults, one child,
// one income, November 2026. Amounts are US dollars per month.

export const household = {
  name: 'The Alvarez household',
  members: 'Mara & Luis Alvarez, and Sofia (age 7)',
  month: 'November 2026',
  income: 6850,
  incomeNote: 'Take-home pay after tax, one salary',
};

export const categories = [
  { id: 'housing', label: 'Housing & rent', group: 'needs', planned: 1950, actual: 1950, note: '2-bed apartment, incl. parking' },
  { id: 'groceries', label: 'Groceries', group: 'needs', planned: 720, actual: 768, note: 'Weekly shop, incl. school lunches' },
  { id: 'transport', label: 'Transport', group: 'needs', planned: 480, actual: 452, note: 'Fuel, bus passes, one car' },
  { id: 'utilities', label: 'Utilities & bills', group: 'needs', planned: 310, actual: 298, note: 'Electric, water, internet, phones' },
  { id: 'childcare', label: 'Childcare & school', group: 'needs', planned: 650, actual: 650, note: 'After-school club, term fees' },
  { id: 'health', label: 'Health & insurance', group: 'needs', planned: 420, actual: 445, note: 'Health plan, dental, prescriptions' },
  { id: 'clothing', label: 'Clothing', group: 'needs', planned: 120, actual: 96, note: 'Sofia outgrew her winter coat' },
  { id: 'dining', label: 'Dining out', group: 'wants', planned: 240, actual: 286, note: 'Two takeaways a week, one dinner out' },
  { id: 'entertainment', label: 'Fun & streaming', group: 'wants', planned: 180, actual: 214, note: 'Streaming, cinema, Sofia’s dance class' },
  { id: 'personal', label: 'Personal & household', group: 'wants', planned: 200, actual: 187, note: 'Haircuts, cleaning, small repairs' },
  { id: 'savings', label: 'Savings & investing', group: 'savings', planned: 1000, actual: 1000, note: 'Auto-transfer on payday' },
  { id: 'misc', label: 'Misc & buffer', group: 'wants', planned: 180, actual: 163, note: 'Gifts, surprises, the odd splurge' },
];

export const groupLabels = {
  needs: 'Needs — must-haves',
  wants: 'Wants — nice-to-haves',
  savings: 'Savings & future',
};

export const goals = [
  { id: 'emergency', label: 'Emergency fund', target: 12000, saved: 7400, monthly: 400, note: 'Three months of essentials, kept in a high-yield savings account.' },
  { id: 'japan', label: 'Japan family trip', target: 3600, saved: 1150, monthly: 150, note: 'Flights and a week in Kyoto next spring — Sofia’s first bullet train.' },
  { id: 'car', label: 'Next car deposit', target: 8000, saved: 2300, monthly: 250, note: 'Trading up to a bigger car before Sofia starts secondary school.' },
];

// The card balance the guide's payoff simulator starts from: a store card
// the household is clearing. APR is annual, payment is per month.
export const payoffExample = {
  balance: 4800,
  apr: 22,
  payment: 150,
};
