// Opportunity-specific planning checklists (D01).
//
// Steps come from two clearly labeled sources:
//   source: 'provider' -> the provider's own published steps, taken verbatim
//                         from the verified `howToApply` data (Stage B).
//   source: 'planning' -> general planning guidance from Money Radar. These
//                         never claim to be official requirements.
// `after` names a step that usually comes first. It only produces a gentle
// warning; steps can still be checked in any order.

import { deadlineInfo } from './format.js';

const FOLLOW_UP = {
  Loan: 'Before borrowing, get the repayment terms from the lender in writing',
  'Tax credit': 'Keep your records with your tax documents',
  'Tax deduction': 'Keep your records with your tax documents',
  'Tuition waiver': 'Check your tuition bill each term to confirm the waiver was applied',
  'Employer education benefit': 'Confirm your enrollment and the covered costs with your employer',
};
const DEFAULT_FOLLOW_UP = 'Watch for a decision or award notice from the provider';

// Builds the checklist for an opportunity. Returns { kind, note, steps }.
// kind 'provider-based' when official steps exist, otherwise 'general'.
export function buildChecklist(opportunity, today = new Date()) {
  if (!opportunity) {
    return {
      kind: 'general',
      note: 'General planning checklist. Details for this opportunity are not available.',
      steps: [
        { id: 'review', label: 'Find and read the official program page', source: 'planning' },
        { id: 'followup', label: DEFAULT_FOLLOW_UP, source: 'planning', after: 'review' },
      ],
    };
  }

  const officialLink = opportunity.links?.[0] ?? null;
  const providerSteps = (opportunity.howToApply ?? []).map((label, index) => ({
    id: `apply-${index + 1}`,
    label,
    source: 'provider',
    after: index === 0 ? 'review' : `apply-${index}`,
  }));
  const lastProviderStep = providerSteps.at(-1)?.id ?? 'review';
  const deadline = deadlineInfo(opportunity.deadline, today);

  const steps = [
    {
      id: 'review',
      label: 'Read the official requirements',
      detail: officialLink ? `Start with: ${officialLink.label}` : undefined,
      link: officialLink?.url,
      source: 'planning',
    },
    {
      id: 'deadline',
      label: `Note the deadline: ${deadline.label}`,
      detail: opportunity.deadline?.note,
      source: 'planning',
    },
  ];
  if (Array.isArray(opportunity.documents) && opportunity.documents.length > 0) {
    steps.push({
      id: 'documents',
      label: `Prepare: ${opportunity.documents.join('; ')}`,
      source: 'planning',
      after: 'review',
    });
  }
  steps.push(...providerSteps);
  steps.push({
    id: 'followup',
    label: FOLLOW_UP[opportunity.benefitType] ?? DEFAULT_FOLLOW_UP,
    source: 'planning',
    after: lastProviderStep,
  });

  return providerSteps.length > 0
    ? {
        kind: 'provider-based',
        note: 'Steps marked “From the provider” come from the official instructions. The others are general planning steps.',
        steps,
      }
    : { kind: 'general', note: 'General planning checklist. The provider has not published step-by-step instructions.', steps };
}

// Returns the unchecked prerequisite of a step, or null.
export function unmetPrerequisite(steps, stepId) {
  const step = steps.find((s) => s.id === stepId);
  if (!step?.after) return null;
  const before = steps.find((s) => s.id === step.after);
  return before && !before.checked ? before : null;
}

export function progressOf(pursuit) {
  const total = pursuit.steps.length;
  const done = pursuit.steps.filter((s) => s.checked).length;
  return { done, total, complete: total > 0 && done === total, next: pursuit.steps.find((s) => !s.checked) ?? null };
}
