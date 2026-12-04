// Search, filter and sort rules for Explore (B03). Pure functions so the
// behavior is unit-tested and the same rules apply everywhere.

import { STATUS_ORDER } from '../recommendations.js';
import { comparableAmount, deadlineInfo } from './format.js';

export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Best match' },
  { id: 'deadline', label: 'Deadline (soonest first)' },
  { id: 'amount', label: 'Award amount (grants and scholarships)' },
  { id: 'title', label: 'Name (A–Z)' },
];

const searchableText = (o) =>
  [o.title, o.provider, o.summary, o.description, o.benefitType, o.audience].join(' ').toLowerCase();

// options: { search, category, savedOnly, savedIds, hideMismatches, matchById }
export function filterOpportunities(list, options) {
  const term = (options.search ?? '').trim().toLowerCase();
  const saved = new Set(options.savedIds ?? []);
  return list.filter(
    (o) =>
      (!options.category || options.category === 'ALL' || o.category === options.category) &&
      (!term || searchableText(o).includes(term)) &&
      (!options.savedOnly || saved.has(o.id)) &&
      (!options.hideMismatches || options.matchById?.[o.id]?.status !== 'mismatch')
  );
}

// Stable sort; ties keep catalog order. Items without a value (no date, no
// comparable amount) always go last.
export function sortOpportunities(list, sortId, { matchById = {}, today = new Date() } = {}) {
  const indexed = list.map((o, index) => ({ o, index }));
  const byIndex = (a, b) => a.index - b.index;
  const lastIfMissing = (va, vb) => {
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    return null;
  };

  let compare;
  if (sortId === 'deadline') {
    compare = (a, b) => {
      const va = deadlineInfo(a.o.deadline, today).sortValue;
      const vb = deadlineInfo(b.o.deadline, today).sortValue;
      if (va === vb) return byIndex(a, b);
      if (va === Infinity) return 1;
      if (vb === Infinity) return -1;
      return va - vb;
    };
  } else if (sortId === 'amount') {
    compare = (a, b) => {
      const va = comparableAmount(a.o.amount);
      const vb = comparableAmount(b.o.amount);
      const missing = lastIfMissing(va, vb);
      if (missing !== null) return missing || byIndex(a, b);
      return vb - va || byIndex(a, b);
    };
  } else if (sortId === 'title') {
    compare = (a, b) => a.o.title.localeCompare(b.o.title, 'en', { sensitivity: 'base' }) || byIndex(a, b);
  } else {
    compare = (a, b) => {
      const ma = matchById[a.o.id];
      const mb = matchById[b.o.id];
      if (!ma || !mb) return byIndex(a, b);
      return (
        STATUS_ORDER.indexOf(ma.status) - STATUS_ORDER.indexOf(mb.status) ||
        Number(mb.goalMatch) - Number(ma.goalMatch) ||
        mb.counts.met - ma.counts.met ||
        byIndex(a, b)
      );
    };
  }
  return indexed.sort(compare).map(({ o }) => o);
}
