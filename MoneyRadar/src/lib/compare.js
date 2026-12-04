// Builds the side-by-side comparison (C01) as plain data, so the table only
// renders what the verified catalog says. Every cell is one of:
//   { kind: 'text', text, label?, note?, tone? }
//   { kind: 'list', items, tone?, empty?, ordered? }
//   { kind: 'links', items: [{ label, url }] }
//   { kind: 'unavailable', text }   -> the source did not state it
//   { kind: 'na', text }            -> does not apply to this kind of benefit
// Nothing is invented to fill a cell.

import { categoryInfo } from '../data/opportunities.js';
import { amountLabel, deadlineInfo, formatAmount } from './format.js';

export const NOT_STATED = { kind: 'unavailable', text: 'Not stated by the provider' };
const notApplicable = (why) => ({ kind: 'na', text: `Not applicable: ${why}` });

function amountCell(item) {
  const notes = [];
  if (item.amount.asOf) {
    notes.push(item.amount.isCurrent ? `${item.amount.asOf}.` : `${item.amount.asOf}; not a confirmed current figure.`);
  }
  if (item.amount.note) notes.push(item.amount.note);
  return { kind: 'text', label: amountLabel(item.benefitType), text: formatAmount(item.amount), note: notes.join(' ') || undefined };
}

function deadlineCell(item, today) {
  const info = deadlineInfo(item.deadline, today);
  const tone = info.status === 'closed' ? 'conflict' : info.status === 'soon' ? 'warn' : undefined;
  return { kind: 'text', text: info.label, note: item.deadline.note, tone };
}

function fitCell(match, profileStarted) {
  if (!profileStarted) return { kind: 'unavailable', text: 'Answer profile questions in My Radar to see how this fits you' };
  const tone = { 'profile-match': 'good', possible: 'warn', 'needs-info': undefined, mismatch: 'conflict' }[match.status];
  return { kind: 'text', text: match.label, note: [match.goalNote, match.description].filter(Boolean).join('. '), tone };
}

export const COMPARE_ROWS = [
  { id: 'type', key: true, label: 'Category and type', cell: (item) => ({ kind: 'text', text: `${categoryInfo(item.category).label} · ${item.benefitType}` }) },
  { id: 'amount', key: true, label: 'Amount or benefit', cell: (item) => amountCell(item) },
  { id: 'deadline', key: true, label: 'Deadline and availability', cell: (item, ctx) => deadlineCell(item, ctx.today) },
  { id: 'fit', key: true, label: 'Fit with your answers', cell: (item, ctx) => fitCell(ctx.match, ctx.profileStarted) },
  {
    id: 'met',
    key: true,
    label: 'Requirements your answers meet',
    cell: (item, { match, profileStarted }) =>
      profileStarted
        ? { kind: 'list', items: match.checks.filter((c) => c.state === 'met').map((c) => c.label), tone: 'good', empty: 'None confirmed by your answers yet' }
        : { kind: 'unavailable', text: 'Answer profile questions to check' },
  },
  {
    id: 'conflicts',
    key: true,
    label: 'Conflicts with your answers',
    cell: (item, { match, profileStarted }) =>
      profileStarted
        ? {
            kind: 'list',
            items: match.checks.filter((c) => c.state === 'conflict').map((c) => `${c.label} (${c.note.replace(/^Your answer: /, 'you answered ')})`),
            tone: 'conflict',
            empty: 'None found',
          }
        : { kind: 'unavailable', text: 'Answer profile questions to check' },
  },
  {
    id: 'confirm',
    label: 'Still to confirm',
    cell: (item, { match }) => ({
      kind: 'list',
      items: [
        ...match.checks.filter((c) => c.state === 'unknown').map((c) => `${c.label} (not known from your answers)`),
        ...match.verify.map((v) => `${v.text} (provider decides)`),
      ],
      empty: 'Nothing else listed',
    }),
  },
  { id: 'requirements', label: 'All listed requirements', cell: (item) => ({ kind: 'list', items: item.requirements }) },
  { id: 'fees', label: 'Fees and costs', cell: (item) => (item.costs ? { kind: 'text', text: item.costs } : NOT_STATED) },
  {
    id: 'repayment',
    key: true,
    label: 'Repayment',
    cell: (item) =>
      item.benefitType === 'Loan'
        ? item.repayment
          ? { kind: 'text', text: item.repayment, tone: 'warn' }
          : NOT_STATED
        : notApplicable('this is not a loan'),
  },
  {
    id: 'documents',
    label: 'Documents and forms',
    cell: (item) => (Array.isArray(item.documents) && item.documents.length ? { kind: 'list', items: item.documents } : NOT_STATED),
  },
  { id: 'apply', label: 'How to apply', cell: (item) => ({ kind: 'list', items: item.howToApply, ordered: true }) },
  { id: 'links', label: 'Official sources', cell: (item) => ({ kind: 'links', items: item.links }) },
];

// Returns [{ id, label, cells, differs }] for the given opportunities.
export function buildComparison(items, { matchById, profileStarted, today = new Date() }) {
  return COMPARE_ROWS.map((row) => {
    const cells = items.map((item) => row.cell(item, { match: matchById[item.id], profileStarted, today }));
    // Only key decision rows are marked, so the highlight stays meaningful.
    return { id: row.id, label: row.label, cells, differs: Boolean(row.key) && cellsDiffer(cells) };
  });
}

const cellKey = (cell) => JSON.stringify([cell.kind, cell.label ?? null, cell.text ?? null, cell.items ?? null]);

// True when at least two opportunities are compared and their values differ.
export function cellsDiffer(cells) {
  return cells.length > 1 && new Set(cells.map(cellKey)).size > 1;
}

// Distinct benefit types; more than one means amounts are not like-for-like.
export function benefitTypesOf(items) {
  return [...new Set(items.map((item) => item.benefitType))];
}

// Items whose amount is from an earlier year or past guidance.
export function itemsWithHistoricalFigures(items) {
  return items.filter((item) => item.amount.asOf && item.amount.isCurrent === false);
}
