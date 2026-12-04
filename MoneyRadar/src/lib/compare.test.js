import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES, findOpportunity } from '../data/opportunities.js';
import { emptyProfile } from './profile.js';
import { evaluateOpportunity } from '../recommendations.js';
import { COMPARE_ROWS, benefitTypesOf, buildComparison, cellsDiffer, itemsWithHistoricalFigures } from './compare.js';

const today = new Date(2026, 11, 4);
const matchesFor = (profile) => Object.fromEntries(OPPORTUNITIES.map((o) => [o.id, evaluateOpportunity(profile, o)]));
const pick = (...ids) => ids.map(findOpportunity);
const row = (table, id) => table.find((r) => r.id === id);

describe('buildComparison', () => {
  const items = pick('federal-pell-grant', 'frost-bank', 'student-loan-interest');
  const profile = { ...emptyProfile(), location: 'outside-us', enrollment: 'undergraduate', enrollmentLoad: 'full-time', income: 'under-30k' };
  const table = buildComparison(items, { matchById: matchesFor(profile), profileStarted: true, today });

  it('has one row per criterion and one cell per opportunity', () => {
    expect(table.map((r) => r.id)).toEqual(COMPARE_ROWS.map((r) => r.id));
    for (const r of table) expect(r.cells).toHaveLength(3);
  });

  it('labels each kind of money instead of treating amounts as equivalent', () => {
    const amounts = row(table, 'amount').cells;
    expect(amounts.map((c) => c.label)).toEqual(['Award', 'Loan amount (must be repaid)', 'Tax deduction']);
    expect(amounts[0].text).toBe('Up to $7,395 per year');
    expect(amounts[1].text).toBe('$8,000');
  });

  it('separates "not applicable" from "not stated by the provider"', () => {
    const repayment = row(table, 'repayment').cells;
    expect(repayment[0]).toMatchObject({ kind: 'na' });
    expect(repayment[1].kind).toBe('text');
    expect(repayment[1].text).toMatch(/must be repaid/i);
    const documents = row(table, 'documents').cells;
    expect(documents[0]).toMatchObject({ kind: 'list', items: ['FAFSA'] });
    expect(documents[1]).toMatchObject({ kind: 'unavailable', text: 'Not stated by the provider' });
  });

  it('qualifies figures that are not confirmed current-year values', () => {
    // Synthetic historical figure: the safeguard must hold even if catalog data ages.
    const old = { ...findOpportunity('texas-grant'), amount: { ...findOpportunity('texas-grant').amount, asOf: '2025–26 maximum', isCurrent: false } };
    const cell = row(buildComparison([old], { matchById: matchesFor(profile), profileStarted: true, today }), 'amount').cells[0];
    expect(cell.note).toMatch(/2025–26 maximum; not a confirmed current figure/);
    const pell = row(table, 'amount').cells[0];
    expect(pell.note).toMatch(/2026–27 award year/);
    expect(pell.note).not.toMatch(/not a confirmed/);
    expect(itemsWithHistoricalFigures([old, findOpportunity('federal-pell-grant')]).map((o) => o.id)).toEqual(['texas-grant']);
    expect(itemsWithHistoricalFigures(OPPORTUNITIES)).toEqual([]); // every catalog figure is current as of the check date
  });

  it('shows met, conflicting and unconfirmed requirements from the profile', () => {
    const texas = buildComparison(pick('texas-grant'), { matchById: matchesFor(profile), profileStarted: true, today });
    expect(row(texas, 'fit').cells[0]).toMatchObject({ text: 'Does not match known criteria', tone: 'conflict' });
    expect(row(texas, 'conflicts').cells[0].items[0]).toBe('Texas resident (you answered Outside the U.S.)');
    expect(row(texas, 'met').cells[0].items).toContain('Enrolled in an undergraduate program');
    expect(row(texas, 'confirm').cells[0].items.some((t) => /provider decides/.test(t))).toBe(true);
  });

  it('does not show a fit without profile answers', () => {
    const blank = buildComparison(items, { matchById: matchesFor(emptyProfile()), profileStarted: false, today });
    expect(row(blank, 'fit').cells.every((c) => c.kind === 'unavailable')).toBe(true);
    expect(row(blank, 'conflicts').cells.every((c) => c.kind === 'unavailable')).toBe(true);
  });

  it('never uses percentages or declares a winner', () => {
    expect(JSON.stringify(table)).not.toMatch(/%|best choice|winner|recommended choice/i);
  });
});

describe('difference highlighting', () => {
  it('only marks key decision rows', () => {
    const table = buildComparison(pick('federal-pell-grant', 'frost-bank'), { matchById: matchesFor(emptyProfile()), profileStarted: false, today });
    expect(row(table, 'amount').differs).toBe(true);
    expect(row(table, 'requirements').differs).toBe(false);
    expect(row(table, 'links').differs).toBe(false);
  });
});

describe('difference helpers', () => {
  it('marks rows that differ, but never with a single column', () => {
    expect(cellsDiffer([{ kind: 'text', text: 'A' }, { kind: 'text', text: 'B' }])).toBe(true);
    expect(cellsDiffer([{ kind: 'text', text: 'A' }, { kind: 'text', text: 'A' }])).toBe(false);
    expect(cellsDiffer([{ kind: 'text', text: 'A' }])).toBe(false);
  });

  it('lists distinct benefit types', () => {
    expect(benefitTypesOf(pick('federal-pell-grant', 'texas-grant'))).toEqual(['Grant']);
    expect(benefitTypesOf(pick('federal-pell-grant', 'frost-bank'))).toEqual(['Grant', 'Loan']);
  });
});
