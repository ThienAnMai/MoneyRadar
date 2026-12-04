// Shared display formatting for amounts and deadlines (B02).
// Dates are stored as 'YYYY-MM-DD' calendar days and parsed in local time,
// so "2027-02-01" never shifts to Jan 31 in U.S. time zones.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 24 * 60 * 60 * 1000;
export const DUE_SOON_DAYS = 30;

export function parseISODate(iso) {
  const match = typeof iso === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

// "2027-02-01" -> "Feb 1, 2027"
export function formatDate(iso) {
  const date = parseISODate(iso);
  return date ? `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}` : 'Date not available';
}

// 5429 -> "$5,429"
export function formatMoney(value) {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

const periodSuffix = (period) => (period ? ` per ${period}` : '');

// One consistent amount line, e.g. "Up to $5,429 per semester".
export function formatAmount(amount) {
  if (!amount) return 'Amount not stated';
  switch (amount.kind) {
    case 'up-to':
      return `Up to ${formatMoney(amount.max)}${periodSuffix(amount.period)}`;
    case 'range':
      return `${formatMoney(amount.min)}–${formatMoney(amount.max)}${periodSuffix(amount.period)}`;
    case 'fixed':
      return `${formatMoney(amount.max)}${periodSuffix(amount.period)}`;
    default:
      return amount.label ?? 'Varies';
  }
}

// What the amount represents, so different kinds of money are never confused.
const AMOUNT_LABELS = {
  Grant: 'Award',
  Scholarship: 'Award',
  Loan: 'Loan amount (must be repaid)',
  'Tax credit': 'Tax credit',
  'Tax deduction': 'Tax deduction',
  'Work-study job': 'Earnings',
  'Employer education benefit': 'Benefit',
  'Tuition waiver': 'Tuition savings',
};
export function amountLabel(benefitType) {
  return AMOUNT_LABELS[benefitType] ?? 'Amount';
}

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Returns { label, status, sortValue }.
//   status: 'open' | 'soon' | 'closed' | 'ongoing'
//   sortValue: days until the deadline, or Infinity when there is no date.
export function deadlineInfo(deadline, today = new Date()) {
  if (deadline?.kind === 'date') {
    const date = parseISODate(deadline.date);
    if (!date) return { label: 'Deadline not available', status: 'ongoing', sortValue: Infinity };
    const days = Math.round((date - startOfDay(today)) / DAY_MS);
    if (days < 0) return { label: `Closed ${formatDate(deadline.date)}`, status: 'closed', sortValue: Infinity };
    if (days <= DUE_SOON_DAYS) return { label: `Due ${formatDate(deadline.date)}`, status: 'soon', sortValue: days };
    return { label: `Due ${formatDate(deadline.date)}`, status: 'open', sortValue: days };
  }
  return { label: deadline?.label ?? 'Deadline not stated', status: 'ongoing', sortValue: Infinity };
}

// Only grants and scholarships (money that is not repaid) can be ranked by
// amount; everything else returns null and is sorted last.
export function comparableAmount(amount) {
  return amount?.comparable && typeof amount.max === 'number' ? amount.max : null;
}
