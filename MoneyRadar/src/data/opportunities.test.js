import { describe, expect, it } from 'vitest';
import { CATEGORIES, OPPORTUNITIES } from './opportunities.js';
import { parseISODate } from '../lib/format.js';

const categoryIds = CATEGORIES.map((c) => c.id);

describe('opportunity data integrity', () => {
  it('has unique ids and no retired placeholder entries', () => {
    const ids = OPPORTUNITIES.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const retired of ['ed-grant', 'emp-benefit', 'fin-support']) expect(ids).not.toContain(retired);
  });

  it.each(OPPORTUNITIES)('$id has complete, well-formed fields', (o) => {
    for (const key of ['title', 'provider', 'benefitType', 'summary', 'audience', 'description']) {
      expect(typeof o[key], key).toBe('string');
      expect(o[key].trim().length, key).toBeGreaterThan(0);
    }
    expect(categoryIds).toContain(o.category);
    expect(o.requirements.length).toBeGreaterThan(0);
    expect(o.howToApply.length).toBeGreaterThan(0);
    expect(o.links.length).toBeGreaterThan(0);
    for (const link of o.links) expect(link.url).toMatch(/^https:\/\//);
    expect(parseISODate(o.verification.checkedOn)).not.toBeNull();
    if (o.deadline.kind === 'date') expect(parseISODate(o.deadline.date)).not.toBeNull();
    else expect(o.deadline.label).toBeTruthy();
    if (['up-to', 'fixed', 'range'].includes(o.amount.kind)) expect(typeof o.amount.max).toBe('number');
    else expect(o.amount.label).toBeTruthy();
  });

  it('only marks non-repayable cash awards as comparable amounts', () => {
    for (const o of OPPORTUNITIES) {
      if (o.amount.comparable) expect(['Grant', 'Scholarship']).toContain(o.benefitType);
    }
    expect(OPPORTUNITIES.find((o) => o.benefitType === 'Loan').amount.comparable).toBe(false);
  });

  it('contains no placeholder wording or known typos', () => {
    const text = JSON.stringify(OPPORTUNITIES);
    expect(text).not.toMatch(/demo value|demo deadline|example support|processsing|anually|elligible/i);
  });
});
