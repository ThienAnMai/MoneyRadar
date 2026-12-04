import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES, findOpportunity } from '../data/opportunities.js';
import { buildChecklist, progressOf, unmetPrerequisite } from './checklists.js';

const today = new Date(2026, 11, 4);

describe('buildChecklist', () => {
  it('uses the provider’s verified steps verbatim and labels their source', () => {
    const pell = findOpportunity('federal-pell-grant');
    const list = buildChecklist(pell, today);
    const provider = list.steps.filter((s) => s.source === 'provider').map((s) => s.label);
    expect(provider).toEqual(pell.howToApply);
    expect(list.kind).toBe('provider-based');
    expect(list.note).toMatch(/From the provider/);
  });

  it('marks every other step as general planning, never as an official requirement', () => {
    for (const o of OPPORTUNITIES) {
      const list = buildChecklist(o, today);
      for (const step of list.steps) {
        expect(['provider', 'planning']).toContain(step.source);
        if (step.source === 'provider') expect(o.howToApply).toContain(step.label);
      }
    }
  });

  it('adapts to the kind of benefit', () => {
    expect(buildChecklist(findOpportunity('frost-bank'), today).steps.at(-1).label).toMatch(/repayment terms/);
    expect(buildChecklist(findOpportunity('student-loan-interest'), today).steps.at(-1).label).toMatch(/tax documents/);
    expect(buildChecklist(findOpportunity('utd-tuition-waiver'), today).steps.at(-1).label).toMatch(/tuition bill/);
    expect(buildChecklist(findOpportunity('esa-foundation'), today).steps.at(-1).label).toMatch(/decision or award notice/);
  });

  it('includes documents only when a source names them, and the formatted deadline', () => {
    const pell = buildChecklist(findOpportunity('federal-pell-grant'), today);
    expect(pell.steps.some((s) => s.label === 'Prepare: FAFSA')).toBe(true);
    const esa = buildChecklist(findOpportunity('esa-foundation'), today);
    expect(esa.steps.some((s) => s.id === 'documents')).toBe(false);
    expect(esa.steps.find((s) => s.id === 'deadline').label).toBe('Note the deadline: Due Feb 1, 2027');
  });

  it('links the first step to the official source', () => {
    const texas = findOpportunity('texas-grant');
    expect(buildChecklist(texas, today).steps[0].link).toBe(texas.links[0].url);
  });

  it('falls back to a clearly labeled general checklist when data is missing', () => {
    const list = buildChecklist(null, today);
    expect(list.kind).toBe('general');
    expect(list.note).toMatch(/General planning checklist/);
    expect(list.steps.every((s) => s.source === 'planning')).toBe(true);
    const noSteps = buildChecklist({ ...findOpportunity('esa-foundation'), howToApply: [] }, today);
    expect(noSteps.kind).toBe('general');
  });

  it('uses unique step ids', () => {
    for (const o of OPPORTUNITIES) {
      const ids = buildChecklist(o, today).steps.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('prerequisites and progress', () => {
  const steps = buildChecklist(findOpportunity('federal-pell-grant'), today).steps.map((s) => ({ ...s, checked: false }));

  it('reports an unchecked earlier step without blocking', () => {
    const lastId = steps.at(-1).id;
    expect(unmetPrerequisite(steps, lastId)).not.toBeNull();
    const withPrereq = steps.map((s) => (s.id === steps.at(-1).after ? { ...s, checked: true } : s));
    expect(unmetPrerequisite(withPrereq, lastId)).toBeNull();
    expect(unmetPrerequisite(steps, 'review')).toBeNull();
  });

  it('computes progress, completion and the next step', () => {
    expect(progressOf({ steps })).toMatchObject({ done: 0, total: steps.length, complete: false, next: steps[0] });
    const all = steps.map((s) => ({ ...s, checked: true }));
    expect(progressOf({ steps: all })).toMatchObject({ done: steps.length, complete: true, next: null });
  });
});
