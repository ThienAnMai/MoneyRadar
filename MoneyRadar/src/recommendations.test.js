import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES, findOpportunity } from './data/opportunities.js';
import { emptyProfile } from './lib/profile.js';
import { MATCH_RULES, countByStatus, evaluateOpportunity, getRecommendations, rankOpportunities } from './recommendations.js';

const profileWith = (answers) => ({ ...emptyProfile(), ...answers });
const texasGrant = findOpportunity('texas-grant');

describe('matching rules', () => {
  it('has a rule for every opportunity in the catalog', () => {
    for (const o of OPPORTUNITIES) expect(MATCH_RULES[o.id], o.id).toBeDefined();
  });

  it('recommends nothing and marks everything "More information needed" for an empty profile', () => {
    const empty = emptyProfile();
    expect(getRecommendations(empty, OPPORTUNITIES)).toEqual([]);
    for (const o of OPPORTUNITIES) expect(evaluateOpportunity(empty, o).status).toBe('needs-info');
  });

  it('flags the Texas-only grant as a conflict when the location changes to outside the U.S.', () => {
    const inTexas = profileWith({ location: 'texas', enrollment: 'undergraduate' });
    expect(evaluateOpportunity(inTexas, texasGrant).status).toBe('possible');

    const abroad = profileWith({ location: 'outside-us', enrollment: 'undergraduate' });
    const result = evaluateOpportunity(abroad, texasGrant);
    expect(result.status).toBe('mismatch');
    expect(result.label).toBe('Does not match known criteria');
    expect(result.checks.find((c) => c.label === 'Texas resident').state).toBe('conflict');
    expect(getRecommendations(abroad, OPPORTUNITIES).map((o) => o.id)).not.toContain('texas-grant');
  });

  it('treats "Prefer not to say" and "Not sure" as unknown, never as a conflict', () => {
    const p = profileWith({ location: 'prefer-not', enrollment: 'undergraduate', enrollmentLoad: 'not-sure' });
    const result = evaluateOpportunity(p, texasGrant);
    expect(result.status).toBe('possible');
    expect(result.checks.find((c) => c.label === 'Texas resident').state).toBe('unknown');
    expect(result.checks.find((c) => c.label === 'Enrolled at least three-quarter time').state).toBe('unknown');
  });

  it('never upgrades to "Profile match" when the provider must confirm a deciding requirement', () => {
    const employed = profileWith({ employment: 'full-time' });
    const result = evaluateOpportunity(employed, findOpportunity('amazon-career-choice'));
    expect(result.counts.met).toBe(1);
    expect(result.status).toBe('possible');
    expect(result.verify.some((v) => v.critical && /Amazon/.test(v.text))).toBe(true);
  });

  it('gives "Profile match" only when every checkable requirement is met', () => {
    const pell = findOpportunity('federal-pell-grant');
    const p = profileWith({ enrollment: 'undergraduate', income: 'under-30k' });
    expect(evaluateOpportunity(p, pell).status).toBe('profile-match');
    const partial = profileWith({ enrollment: 'undergraduate' });
    expect(evaluateOpportunity(partial, pell).status).toBe('possible');
  });

  it('a higher income is unknown for need-based aid, not a mismatch', () => {
    const p = profileWith({ location: 'texas', income: '60k-plus' });
    const check = evaluateOpportunity(p, findOpportunity('workforce-pell')).checks.find((c) => c.label === 'Financial need');
    expect(check.state).toBe('unknown');
  });

  it('ranks by match level and uses the goal only to order results', () => {
    const p = profileWith({ location: 'texas', enrollment: 'undergraduate', enrollmentLoad: 'full-time', goal: 'career-training' });
    const ranked = rankOpportunities(p, OPPORTUNITIES);
    const order = ['profile-match', 'possible', 'needs-info', 'mismatch'];
    for (let i = 1; i < ranked.length; i += 1) {
      expect(order.indexOf(ranked[i].match.status)).toBeGreaterThanOrEqual(order.indexOf(ranked[i - 1].match.status));
    }
    expect(countByStatus(p, OPPORTUNITIES)).toEqual(countByStatus({ ...p, goal: null }, OPPORTUNITIES));
  });

  it('never claims that the user qualifies', () => {
    const p = profileWith({ location: 'texas', enrollment: 'undergraduate', enrollmentLoad: 'full-time', degree: 'high-school', income: 'under-30k', employment: 'part-time', goal: 'tuition' });
    for (const o of OPPORTUNITIES) {
      expect(JSON.stringify(evaluateOpportunity(p, o))).not.toMatch(/you qualify|you are eligible|guaranteed/i);
    }
  });

  it('does not mutate the profile or opportunity', () => {
    const p = Object.freeze(profileWith({ location: 'texas' }));
    const o = Object.freeze({ ...texasGrant });
    expect(() => evaluateOpportunity(p, o)).not.toThrow();
  });
});

describe('rules corrected against official sources (Stage B)', () => {
  it('does not require Texas residency for the Mantzel loan (requirement is attending a Texas school)', () => {
    const p = profileWith({ location: 'other-us', enrollment: 'undergraduate', enrollmentLoad: 'full-time' });
    const result = evaluateOpportunity(p, findOpportunity('frost-bank'));
    expect(result.status).toBe('possible');
    expect(result.verify.some((v) => v.critical && /Texas/.test(v.text))).toBe(true);
  });

  it('rules out the TEXAS Grant for someone who already has a bachelor’s degree', () => {
    const p = profileWith({ location: 'texas', enrollment: 'undergraduate', degree: 'bachelor' });
    expect(evaluateOpportunity(p, findOpportunity('texas-grant')).status).toBe('mismatch');
  });

  it('rules out Pell for graduate students and the AOTC beyond the first four years', () => {
    const grad = profileWith({ enrollment: 'graduate', degree: 'bachelor' });
    expect(evaluateOpportunity(grad, findOpportunity('federal-pell-grant')).status).toBe('mismatch');
    expect(evaluateOpportunity(grad, findOpportunity('american-opportunity-credit')).status).toBe('mismatch');
  });

  it('never treats household income as a conflict for IRS income limits', () => {
    const p = profileWith({ enrollment: 'undergraduate', income: '60k-plus' });
    const check = evaluateOpportunity(p, findOpportunity('american-opportunity-credit')).checks.find((c) => /IRS/.test(c.label));
    expect(check.state).toBe('unknown');
    expect(check.note).toMatch(/not household income/);
  });

  it('keeps provider-only requirements as "Possible match" at best', () => {
    const p = profileWith({ location: 'texas', enrollment: 'undergraduate', enrollmentLoad: 'full-time', employment: 'part-time', income: 'under-30k', degree: 'high-school', goal: 'tuition' });
    for (const id of ['phcc-scholarship', 'amazon-career-choice', 'frost-bank', 'esa-foundation', 'workforce-pell']) {
      expect(['possible', 'mismatch', 'needs-info'], id).toContain(evaluateOpportunity(p, findOpportunity(id)).status);
    }
  });
});
