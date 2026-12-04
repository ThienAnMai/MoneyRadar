import { describe, expect, it } from 'vitest';
import { amountLabel, comparableAmount, deadlineInfo, formatAmount, formatDate, formatMoney, parseISODate } from './format.js';

describe('dates', () => {
  it('formats ISO calendar days without time-zone shifting', () => {
    expect(formatDate('2027-02-01')).toBe('Feb 1, 2027');
    expect(formatDate('2026-11-30')).toBe('Nov 30, 2026');
    expect(parseISODate('2027-02-01').getDate()).toBe(1);
  });

  it('rejects invalid dates', () => {
    expect(parseISODate('2027-02-30')).toBeNull();
    expect(parseISODate('January 15 2027')).toBeNull();
    expect(formatDate(null)).toBe('Date not available');
  });
});

describe('amounts', () => {
  it('formats money and amount kinds consistently', () => {
    expect(formatMoney(5429)).toBe('$5,429');
    expect(formatAmount({ kind: 'up-to', max: 5429, period: 'semester' })).toBe('Up to $5,429 per semester');
    expect(formatAmount({ kind: 'range', min: 1000, max: 25000 })).toBe('$1,000–$25,000');
    expect(formatAmount({ kind: 'fixed', max: 8000 })).toBe('$8,000');
    expect(formatAmount({ kind: 'varies', label: 'Varies by scholarship' })).toBe('Varies by scholarship');
    expect(formatAmount(null)).toBe('Amount not stated');
  });

  it('labels what each amount represents', () => {
    expect(amountLabel('Loan')).toMatch(/must be repaid/);
    expect(amountLabel('Tax deduction')).toBe('Tax deduction');
    expect(amountLabel('Grant')).toBe('Award');
  });

  it('only treats non-repayable cash awards as comparable', () => {
    expect(comparableAmount({ kind: 'up-to', max: 7395, comparable: true })).toBe(7395);
    expect(comparableAmount({ kind: 'fixed', max: 8000, comparable: false })).toBeNull();
    expect(comparableAmount({ kind: 'varies', comparable: false })).toBeNull();
  });
});

describe('deadlines', () => {
  const today = new Date(2026, 11, 4); // Dec 4, 2026

  it('marks open, due-soon and closed dates', () => {
    expect(deadlineInfo({ kind: 'date', date: '2027-05-01' }, today)).toMatchObject({ status: 'open', label: 'Due May 1, 2027' });
    expect(deadlineInfo({ kind: 'date', date: '2026-12-20' }, today)).toMatchObject({ status: 'soon', sortValue: 16 });
    expect(deadlineInfo({ kind: 'date', date: '2026-12-04' }, today)).toMatchObject({ status: 'soon', sortValue: 0 });
    expect(deadlineInfo({ kind: 'date', date: '2026-11-30' }, today)).toMatchObject({ status: 'closed', label: 'Closed Nov 30, 2026' });
  });

  it('uses the provided label for rolling and varying deadlines and sorts them last', () => {
    const info = deadlineInfo({ kind: 'rolling', label: 'Until funds run out' }, today);
    expect(info).toMatchObject({ status: 'ongoing', label: 'Until funds run out', sortValue: Infinity });
    expect(deadlineInfo(undefined, today).label).toBe('Deadline not stated');
  });
});
