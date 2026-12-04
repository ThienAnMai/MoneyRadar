import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES } from '../data/opportunities.js';
import { emptyProfile } from './profile.js';
import { evaluateOpportunity } from '../recommendations.js';
import { filterOpportunities, sortOpportunities } from './explore.js';

const matchesFor = (profile) => Object.fromEntries(OPPORTUNITIES.map((o) => [o.id, evaluateOpportunity(profile, o)]));
const ids = (list) => list.map((o) => o.id);
const today = new Date(2026, 11, 4);

describe('filterOpportunities', () => {
  it('searches title, provider and description case-insensitively', () => {
    expect(ids(filterOpportunities(OPPORTUNITIES, { search: '  IRS ' }))).toEqual(['american-opportunity-credit', 'student-loan-interest']);
    expect(ids(filterOpportunities(OPPORTUNITIES, { search: 'hvacr' }))).toEqual(['phcc-scholarship']);
  });

  it('filters by category', () => {
    expect(ids(filterOpportunities(OPPORTUNITIES, { category: 'LOAN' }))).toEqual(['frost-bank']);
    expect(filterOpportunities(OPPORTUNITIES, { category: 'ALL' })).toHaveLength(OPPORTUNITIES.length);
  });

  it('shows only saved items when requested', () => {
    const result = filterOpportunities(OPPORTUNITIES, { savedOnly: true, savedIds: ['texas-grant', 'frost-bank'] });
    expect(ids(result)).toEqual(['texas-grant', 'frost-bank']);
    expect(filterOpportunities(OPPORTUNITIES, { savedOnly: true, savedIds: [] })).toEqual([]);
  });

  it('hides known mismatches only when asked', () => {
    const matchById = matchesFor({ ...emptyProfile(), location: 'outside-us', enrollment: 'graduate' });
    const hidden = filterOpportunities(OPPORTUNITIES, { hideMismatches: true, matchById });
    expect(ids(hidden)).not.toContain('texas-grant');
    expect(hidden.every((o) => matchById[o.id].status !== 'mismatch')).toBe(true);
    expect(filterOpportunities(OPPORTUNITIES, { hideMismatches: false, matchById })).toHaveLength(OPPORTUNITIES.length);
  });
});

describe('sortOpportunities', () => {
  it('sorts by amount using only grants and scholarships, others last', () => {
    const sorted = ids(sortOpportunities(OPPORTUNITIES, 'amount', { today }));
    expect(sorted.slice(0, 2)).toEqual(['federal-pell-grant', 'texas-grant']);
    expect(sorted.indexOf('frost-bank')).toBeGreaterThan(1);
    expect(sorted.indexOf('student-loan-interest')).toBeGreaterThan(1);
  });

  it('sorts by deadline with undated items last', () => {
    const sorted = sortOpportunities(OPPORTUNITIES, 'deadline', { today });
    expect(ids(sorted).slice(0, 2)).toEqual(['esa-foundation', 'phcc-scholarship']);
    expect(sorted.slice(2).every((o) => o.deadline.kind !== 'date')).toBe(true);
  });

  it('sorts alphabetically', () => {
    const titles = sortOpportunities(OPPORTUNITIES, 'title').map((o) => o.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
  });

  it('sorts by best match, keeping catalog order when there is no profile', () => {
    expect(ids(sortOpportunities(OPPORTUNITIES, 'relevance', { matchById: matchesFor(emptyProfile()) }))).toEqual(ids(OPPORTUNITIES));
    const matchById = matchesFor({ ...emptyProfile(), location: 'outside-us', enrollment: 'undergraduate' });
    const sorted = sortOpportunities(OPPORTUNITIES, 'relevance', { matchById });
    const firstMismatch = sorted.findIndex((o) => matchById[o.id].status === 'mismatch');
    expect(sorted.slice(firstMismatch).every((o) => matchById[o.id].status === 'mismatch')).toBe(true);
    expect(matchById['texas-grant'].status).toBe('mismatch');
  });

  it('does not mutate the input list', () => {
    const copy = [...OPPORTUNITIES];
    sortOpportunities(OPPORTUNITIES, 'title');
    expect(OPPORTUNITIES).toEqual(copy);
  });
});
