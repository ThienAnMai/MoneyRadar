import { describe, expect, it } from 'vitest';
import { findOpportunity } from '../data/opportunities.js';
import { emptyProfile } from '../lib/profile.js';
import { MAX_COMPARE, initialUserData, sanitizeUserData, userDataReducer } from './appState.js';

const run = (actions, start = initialUserData()) => actions.reduce(userDataReducer, start);

describe('initial state', () => {
  it('has no answers, saved items, comparisons or pursuits', () => {
    expect(initialUserData()).toEqual({ profile: emptyProfile(), profileUpdatedAt: null, savedIds: [], compareIds: [], pursuits: [] });
  });
});

describe('saved and comparison state', () => {
  it('saves once, and comparing also saves', () => {
    const s = run([
      { type: 'saved/add', id: 'texas-grant' },
      { type: 'saved/add', id: 'texas-grant' },
      { type: 'compare/add', id: 'esa-foundation' },
    ]);
    expect(s.savedIds).toEqual(['texas-grant', 'esa-foundation']);
    expect(s.compareIds).toEqual(['esa-foundation']);
  });

  it('removing from comparison keeps the item saved; removing a saved item removes it from comparison', () => {
    let s = run([{ type: 'compare/add', id: 'texas-grant' }, { type: 'compare/remove', id: 'texas-grant' }]);
    expect(s.savedIds).toEqual(['texas-grant']);
    s = run([{ type: 'compare/add', id: 'texas-grant' }, { type: 'saved/remove', id: 'texas-grant' }]);
    expect(s.savedIds).toEqual([]);
    expect(s.compareIds).toEqual([]);
  });
});

describe('pursuits', () => {
  const grant = findOpportunity('texas-grant');

  it('starts a new pursuit with zero progress and does not duplicate it', () => {
    const s = run([{ type: 'pursuit/start', opportunity: grant }, { type: 'pursuit/start', opportunity: grant }]);
    expect(s.pursuits).toHaveLength(1);
    expect(s.pursuits[0].steps.every((step) => !step.checked)).toBe(true);
  });

  it('toggles a step on and back off', () => {
    let s = run([{ type: 'pursuit/start', opportunity: grant }, { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 's2' }]);
    expect(s.pursuits[0].steps.map((x) => x.checked)).toEqual([false, true, false]);
    s = userDataReducer(s, { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 's2' });
    expect(s.pursuits[0].steps.every((x) => !x.checked)).toBe(true);
  });
});

describe('profile updates', () => {
  it('stores normalized answers and the update time', () => {
    const s = userDataReducer(initialUserData(), {
      type: 'profile/save',
      profile: { ...emptyProfile(), enrollment: 'not-enrolled', enrollmentLoad: 'full-time', location: 'texas' },
      at: '2026-12-04T12:00:00.000Z',
    });
    expect(s.profile.location).toBe('texas');
    expect(s.profile.enrollmentLoad).toBeNull();
    expect(s.profileUpdatedAt).toBe('2026-12-04T12:00:00.000Z');
  });
});

describe('sanitizeUserData', () => {
  it('drops retired placeholder IDs, duplicates and malformed records', () => {
    const s = sanitizeUserData({
      profile: { location: 'texas', experience: 'Entry-level' },
      savedIds: ['ed-grant', 'texas-grant', 'texas-grant', 42],
      compareIds: ['emp-benefit', 'texas-grant', 'esa-foundation'],
      pursuits: [
        { id: 'fin-support', steps: [{ id: 's1', label: 'x', checked: true }] },
        { id: 'texas-grant', title: 'TEXAS Grant', category: 'EDUCATION', steps: [{ id: 's1', label: 'Check eligibility', checked: true }] },
        { id: 'texas-grant', steps: [] },
        'garbage',
      ],
    });
    expect(s.profile.location).toBe('texas');
    expect(s.profile).not.toHaveProperty('experience');
    expect(s.savedIds).toEqual(['texas-grant']);
    expect(s.compareIds).toEqual(['texas-grant']); // must also be saved
    expect(s.pursuits.map((p) => p.id)).toEqual(['texas-grant']);
    expect(s.pursuits[0].steps[0].checked).toBe(true); // real progress is preserved
  });

  it('returns a clean initial state for missing or invalid data', () => {
    expect(sanitizeUserData(null)).toEqual(initialUserData());
    expect(sanitizeUserData('nope')).toEqual(initialUserData());
  });
});

describe('undo (saved/restore)', () => {
  const start = () =>
    run([
      { type: 'saved/add', id: 'texas-grant' },
      { type: 'compare/add', id: 'esa-foundation' },
      { type: 'saved/add', id: 'frost-bank' },
      { type: 'compare/add', id: 'phcc-scholarship' },
    ]);

  it('restores the exact saved position and comparison position after Remove', () => {
    const before = start();
    expect(before.savedIds).toEqual(['texas-grant', 'esa-foundation', 'frost-bank', 'phcc-scholarship']);
    const savedIndex = before.savedIds.indexOf('esa-foundation');
    const compareIndex = before.compareIds.indexOf('esa-foundation');
    const removed = userDataReducer(before, { type: 'saved/remove', id: 'esa-foundation' });
    const restored = userDataReducer(removed, { type: 'saved/restore', id: 'esa-foundation', savedIndex, compareIndex });
    expect(restored.savedIds).toEqual(before.savedIds);
    expect(restored.compareIds).toEqual(before.compareIds);
  });

  it('keeps changes made after the removal', () => {
    const before = start();
    let s = userDataReducer(before, { type: 'saved/remove', id: 'texas-grant' });
    s = userDataReducer(s, { type: 'saved/add', id: 'federal-pell-grant' });
    s = userDataReducer(s, { type: 'saved/restore', id: 'texas-grant', savedIndex: 0, compareIndex: -1 });
    expect(s.savedIds).toEqual(['texas-grant', 'esa-foundation', 'frost-bank', 'phcc-scholarship', 'federal-pell-grant']);
    expect(s.compareIds).toEqual(['esa-foundation', 'phcc-scholarship']);
  });

  it('restores only the comparison for an item that is still saved, without duplicates', () => {
    const before = start();
    let s = userDataReducer(before, { type: 'compare/remove', id: 'phcc-scholarship' });
    s = userDataReducer(s, { type: 'saved/restore', id: 'phcc-scholarship', savedIndex: 0, compareIndex: 1 });
    s = userDataReducer(s, { type: 'saved/restore', id: 'phcc-scholarship', savedIndex: 0, compareIndex: 1 });
    expect(s.savedIds).toEqual(before.savedIds);
    expect(s.compareIds).toEqual(['esa-foundation', 'phcc-scholarship']);
  });

  it('clamps out-of-range indexes', () => {
    const s = userDataReducer(initialUserData(), { type: 'saved/restore', id: 'texas-grant', savedIndex: 99, compareIndex: 99 });
    expect(s.savedIds).toEqual(['texas-grant']);
    expect(s.compareIds).toEqual(['texas-grant']);
  });
});

describe('comparison limit and replace (C02)', () => {
  const three = () =>
    run([
      { type: 'compare/add', id: 'texas-grant' },
      { type: 'compare/add', id: 'esa-foundation' },
      { type: 'compare/add', id: 'frost-bank' },
    ]);

  it('allows at most three selections and ignores a fourth', () => {
    const s = userDataReducer(three(), { type: 'compare/add', id: 'federal-pell-grant' });
    expect(MAX_COMPARE).toBe(3);
    expect(s.compareIds).toEqual(['texas-grant', 'esa-foundation', 'frost-bank']);
    expect(s.savedIds).not.toContain('federal-pell-grant');
  });

  it('prevents duplicate selections', () => {
    const s = run([{ type: 'compare/add', id: 'texas-grant' }, { type: 'compare/add', id: 'texas-grant' }]);
    expect(s.compareIds).toEqual(['texas-grant']);
    expect(s.savedIds).toEqual(['texas-grant']);
  });

  it('replaces in the same column position and keeps the replaced item saved', () => {
    const s = userDataReducer(three(), { type: 'compare/replace', oldId: 'esa-foundation', newId: 'federal-pell-grant' });
    expect(s.compareIds).toEqual(['texas-grant', 'federal-pell-grant', 'frost-bank']);
    expect(s.savedIds).toEqual(['texas-grant', 'esa-foundation', 'frost-bank', 'federal-pell-grant']);
  });

  it('undoes a replacement by replacing back', () => {
    let s = userDataReducer(three(), { type: 'compare/replace', oldId: 'esa-foundation', newId: 'federal-pell-grant' });
    s = userDataReducer(s, { type: 'compare/replace', oldId: 'federal-pell-grant', newId: 'esa-foundation' });
    s = userDataReducer(s, { type: 'saved/remove', id: 'federal-pell-grant' }); // new item was not saved before
    expect(s).toEqual(three());
  });

  it('ignores invalid replacements (duplicate target or item not compared)', () => {
    const start = three();
    expect(userDataReducer(start, { type: 'compare/replace', oldId: 'texas-grant', newId: 'frost-bank' })).toBe(start);
    expect(userDataReducer(start, { type: 'compare/replace', oldId: 'workforce-pell', newId: 'federal-pell-grant' })).toBe(start);
  });

  it('removing from comparison keeps Saved and tracking progress intact', () => {
    let s = userDataReducer(three(), { type: 'pursuit/start', opportunity: findOpportunity('texas-grant') });
    s = userDataReducer(s, { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 's1' });
    s = userDataReducer(s, { type: 'compare/remove', id: 'texas-grant' });
    expect(s.savedIds).toContain('texas-grant');
    expect(s.pursuits[0].steps[0].checked).toBe(true);
  });

  it('trims stored selections to the limit', () => {
    const ids = ['texas-grant', 'esa-foundation', 'frost-bank', 'federal-pell-grant'];
    const s = sanitizeUserData({ savedIds: ids, compareIds: ids });
    expect(s.compareIds).toEqual(ids.slice(0, 3));
    expect(s.savedIds).toEqual(ids);
  });
});

describe('tracking with checklists, stop and undo (D01)', () => {
  const checklist = {
    kind: 'provider-based',
    note: 'note',
    steps: [
      { id: 'review', label: 'Read', source: 'planning', checked: true },
      { id: 'apply-1', label: 'Apply', source: 'provider', after: 'review' },
    ],
  };
  const grant = findOpportunity('texas-grant');
  const tracked = () => userDataReducer(initialUserData(), { type: 'pursuit/start', opportunity: grant, checklist });

  it('starts a checklist with every step unchecked, keeping source labels', () => {
    const p = tracked().pursuits[0];
    expect(p.steps.every((st) => st.checked === false)).toBe(true);
    expect(p.steps[1]).toMatchObject({ source: 'provider', after: 'review' });
    expect(p.kind).toBe('provider-based');
  });

  it('never duplicates a tracked opportunity', () => {
    const s = userDataReducer(tracked(), { type: 'pursuit/start', opportunity: grant, checklist });
    expect(s.pursuits).toHaveLength(1);
  });

  it('stop tracking leaves saved and comparison state alone', () => {
    let s = userDataReducer(tracked(), { type: 'compare/add', id: 'texas-grant' });
    s = userDataReducer(s, { type: 'pursuit/stop', id: 'texas-grant' });
    expect(s.pursuits).toEqual([]);
    expect(s.savedIds).toEqual(['texas-grant']);
    expect(s.compareIds).toEqual(['texas-grant']);
  });

  it('undo of stop restores progress and position', () => {
    let s = userDataReducer(tracked(), { type: 'pursuit/start', opportunity: findOpportunity('frost-bank'), checklist });
    s = userDataReducer(s, { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 'review' });
    const before = s;
    const pursuit = s.pursuits[0];
    s = userDataReducer(s, { type: 'pursuit/stop', id: 'texas-grant' });
    s = userDataReducer(s, { type: 'pursuit/restore', pursuit, index: 0 });
    expect(s.pursuits).toEqual(before.pursuits);
  });

  it('undo of stop does nothing if the opportunity was tracked again', () => {
    let s = tracked();
    const pursuit = s.pursuits[0];
    s = userDataReducer(s, { type: 'pursuit/stop', id: 'texas-grant' });
    s = userDataReducer(s, { type: 'pursuit/start', opportunity: grant, checklist });
    const again = s;
    expect(userDataReducer(s, { type: 'pursuit/restore', pursuit, index: 0 })).toBe(again);
  });

  it('undo right after tracking keeps a checklist the user already started', () => {
    let s = tracked();
    expect(userDataReducer(s, { type: 'pursuit/stop', id: 'texas-grant', onlyIfUntouched: true }).pursuits).toEqual([]);
    s = userDataReducer(s, { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 'apply-1' });
    expect(userDataReducer(s, { type: 'pursuit/stop', id: 'texas-grant', onlyIfUntouched: true })).toBe(s);
  });

  it('keeps checklist details through save and reload (sanitize)', () => {
    const s = userDataReducer(tracked(), { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 'apply-1' });
    const reloaded = sanitizeUserData(JSON.parse(JSON.stringify(s)));
    expect(reloaded.pursuits[0].steps[1]).toEqual({ id: 'apply-1', label: 'Apply', source: 'provider', after: 'review', checked: true });
    expect(reloaded.pursuits[0].note).toBe('note');
  });
});
