// Rule-based matching shared by Explore, My Radar, Compare and the details view.
// Runs entirely in the browser, with no database.
//
// Each opportunity rule lists:
//   checks: requirements the app can compare with the user's profile answers.
//           Each check returns 'met', 'conflict' or 'unknown'. Missing answers,
//           "Prefer not to say" and "Not sure" are always 'unknown', never a guess.
//   verify: requirements only the provider can confirm (field of study,
//           employer, documents...). `critical: true` means the requirement
//           decides eligibility on its own, so the result can never be
//           better than "Possible match".
//   goals:  profile goals the opportunity serves. Goals only affect ranking.
//
// Results are preliminary. The UI never states that a user qualifies; the
// provider always makes the final decision.

import { NOT_SURE, PREFER_NOT, PROFILE_FIELDS, optionLabel } from './lib/profile.js';

export const MATCH_STATUS = {
  'profile-match': {
    label: 'Profile match',
    description: 'Your answers fit every requirement the app can check. The provider makes the final decision.',
  },
  possible: {
    label: 'Possible match',
    description: 'Nothing in your answers conflicts, but some requirements need more information or confirmation from the provider.',
  },
  'needs-info': {
    label: 'More information needed',
    description: 'Your profile does not answer the questions this opportunity depends on yet.',
  },
  mismatch: {
    label: 'Does not match known criteria',
    description: 'At least one of your answers conflicts with a listed requirement.',
  },
};

// Order used for ranking and for counting.
export const STATUS_ORDER = ['profile-match', 'possible', 'needs-info', 'mismatch'];

const SHORT_LABEL = Object.fromEntries(PROFILE_FIELDS.map((f) => [f.key, f.shortLabel]));
const isUnknownValue = (value) => value == null || value === PREFER_NOT || value === NOT_SURE;

// Builds a check that maps one profile field to met / conflict / unknown.
// Values not listed in `met` or `conflict` are unknown.
function fieldCheck(label, key, { met = [], conflict = [], unknownNote } = {}) {
  return {
    label,
    fields: [key],
    evaluate(profile) {
      const value = profile[key];
      if (met.includes(value)) return { state: 'met', note: `Your answer: ${optionLabel(key, value)}` };
      if (conflict.includes(value)) return { state: 'conflict', note: `Your answer: ${optionLabel(key, value)}` };
      if (value == null) return { state: 'unknown', note: `Answer "${SHORT_LABEL[key]}" in your profile to check this.` };
      if (isUnknownValue(value)) return { state: 'unknown', note: 'You chose not to answer, so this cannot be checked.' };
      return { state: 'unknown', note: unknownNote ?? `Your answer (${optionLabel(key, value)}) does not settle this. Check with the provider.` };
    },
  };
}

const COLLEGE_ENROLLMENT = ['undergraduate', 'graduate', 'trade'];
const NOT_IN_COLLEGE = ['high-school', 'not-enrolled'];

const TEXAS_RESIDENT = fieldCheck('Texas resident', 'location', {
  met: ['texas'],
  conflict: ['other-us', 'outside-us'],
});
const FINANCIAL_NEED = fieldCheck('Financial need', 'income', {
  met: ['under-30k', '30k-60k'],
  unknownNote: 'Need is decided from your aid application and family size, so a higher income does not rule you out.',
});

// Tax benefits use the filer's modified adjusted gross income (MAGI), not
// household income. A household income under $60,000 means the filer's own
// income is also under the lowest phase-out start ($80,000), so it is "met";
// any higher answer is unknown, never a conflict.
const UNDER_INCOME_LIMIT = fieldCheck('Income below the IRS phase-out range', 'income', {
  met: ['under-30k', '30k-60k'],
  unknownNote: 'The limit uses your own modified adjusted gross income (MAGI), not household income. Check the IRS limits for your filing status.',
});

// Met when the user is in college now or has completed some college.
const ATTENDED_COLLEGE = {
  label: 'Has attended college (so may have student loans)',
  fields: ['enrollment', 'degree'],
  evaluate(profile) {
    if (COLLEGE_ENROLLMENT.includes(profile.enrollment)) {
      return { state: 'met', note: `Your answer: ${optionLabel('enrollment', profile.enrollment)}` };
    }
    if (['some-college', 'associate', 'bachelor', 'graduate'].includes(profile.degree)) {
      return { state: 'met', note: `Your answer: ${optionLabel('degree', profile.degree)}` };
    }
    if (profile.enrollment == null && profile.degree == null) {
      return { state: 'unknown', note: 'Answer "Enrollment" or "Completed education" in your profile to check this.' };
    }
    return { state: 'unknown', note: 'Your answers do not show college attendance. Check whether you have qualifying student loans.' };
  },
};

// Rules mirror the requirements verified on official sources on Dec 4, 2026
// (see src/data/opportunities.js). A requirement only becomes a profile check
// when a profile answer can actually confirm or rule it out.
export const MATCH_RULES = {
  'federal-pell-grant': {
    goals: ['tuition', 'career-training', 'general'],
    checks: [
      fieldCheck('Undergraduate student', 'enrollment', {
        met: ['undergraduate', 'trade'],
        conflict: ['graduate'],
        unknownNote: 'Pell is for undergraduates. If you are about to start college, check with the provider.',
      }),
      FINANCIAL_NEED,
    ],
    verify: [{ text: 'Submit the FAFSA; your Student Aid Index (SAI) must be below $14,790 for 2026–27' }],
  },
  'texas-grant': {
    goals: ['tuition'],
    checks: [
      TEXAS_RESIDENT,
      fieldCheck('Enrolled in an undergraduate program', 'enrollment', {
        met: ['undergraduate'],
        conflict: ['high-school', 'not-enrolled', 'graduate'],
      }),
      fieldCheck('Enrolled at least three-quarter time', 'enrollmentLoad', {
        met: ['full-time', 'three-quarter'],
        conflict: ['half-time', 'less-than-half'],
      }),
      fieldCheck('Has not earned a bachelor’s degree', 'degree', {
        met: ['none', 'high-school', 'some-college', 'associate'],
        conflict: ['bachelor', 'graduate'],
      }),
      FINANCIAL_NEED,
    ],
    verify: [
      { text: 'Attends a Texas public university or health-related institution', critical: true },
      { text: 'Financial need is confirmed through your FAFSA or TASFA' },
      { text: 'Registered with Selective Service (or exempt) and no felony conviction' },
    ],
  },
  'esa-foundation': {
    goals: ['tuition'],
    checks: [
      fieldCheck('In college, or about to start', 'enrollment', {
        met: ['undergraduate', 'graduate', 'trade'],
        unknownNote: 'Students about to start college may apply to some ESA scholarships. Check each scholarship’s criteria.',
      }),
    ],
    verify: [{ text: 'Each scholarship has its own criteria; check the application', critical: true }],
  },
  'phcc-scholarship': {
    goals: ['career-training', 'tuition'],
    checks: [
      fieldCheck('In a two-year, trade or four-year undergraduate program, or an apprenticeship', 'enrollment', {
        met: ['undergraduate', 'trade'],
        conflict: ['graduate'],
        unknownNote: 'Apprentices in PHCC-approved programs also qualify. Check with the provider.',
      }),
      fieldCheck('Enrolled full-time (school track)', 'enrollmentLoad', {
        met: ['full-time'],
        conflict: ['three-quarter', 'half-time', 'less-than-half'],
      }),
      fieldCheck('Lives in the U.S.', 'location', {
        met: ['texas', 'other-us'],
        unknownNote: 'Canadian citizen apprentices also qualify. Check with the provider if you live elsewhere.',
      }),
    ],
    verify: [
      { text: 'Studying an approved plumbing, HVACR, mechanical or related major (or in a PHCC-approved apprenticeship)', critical: true },
      { text: 'Legal U.S. resident (citizen or green card holder)' },
    ],
  },
  'federal-work-study': {
    goals: ['tuition', 'general'],
    checks: [
      fieldCheck('Enrolled in college, graduate or professional school', 'enrollment', {
        met: COLLEGE_ENROLLMENT,
        conflict: NOT_IN_COLLEGE,
      }),
      FINANCIAL_NEED,
    ],
    verify: [
      { text: 'Submit the FAFSA' },
      { text: 'Your school participates in Federal Work-Study and has funds available', critical: true },
    ],
  },
  'workforce-pell': {
    goals: ['career-training'],
    checks: [
      fieldCheck('Not in a graduate program', 'enrollment', {
        met: ['trade', 'not-enrolled', 'undergraduate'],
        conflict: ['graduate'],
      }),
      FINANCIAL_NEED,
    ],
    verify: [
      { text: 'Enrolls in a short-term program approved for Workforce Pell (8 to under 15 weeks)', critical: true },
      { text: 'Qualifies for a Pell Grant through the FAFSA' },
    ],
  },
  'amazon-career-choice': {
    goals: ['career-training', 'tuition'],
    checks: [
      fieldCheck('Currently employed', 'employment', {
        met: ['full-time', 'part-time'],
        conflict: ['self-employed', 'not-working'],
      }),
    ],
    verify: [{ text: 'Works for Amazon in the U.S. (most hourly employees, after 90 days)', critical: true }],
  },
  'frost-bank': {
    goals: ['tuition'],
    checks: [
      fieldCheck('Undergraduate or graduate student', 'enrollment', {
        met: ['undergraduate', 'graduate'],
        conflict: NOT_IN_COLLEGE,
      }),
      fieldCheck('Enrolled full-time', 'enrollmentLoad', {
        met: ['full-time'],
        conflict: ['three-quarter', 'half-time', 'less-than-half'],
      }),
    ],
    verify: [
      { text: 'Attends a college or university in Texas', critical: true },
      { text: 'This is a loan that must be repaid' },
    ],
  },
  'utd-tuition-waiver': {
    goals: ['tuition'],
    checks: [
      fieldCheck('Graduate student', 'enrollment', {
        met: ['graduate'],
        conflict: ['high-school', 'undergraduate', 'trade', 'not-enrolled'],
      }),
    ],
    verify: [
      { text: 'Enrolled at UT Dallas and employed at least half-time as a TA or RA', critical: true },
      { text: 'Classified as a non-resident for tuition purposes', critical: true },
      { text: 'At least 9 hours and a 3.0 GPA' },
    ],
  },
  'american-opportunity-credit': {
    goals: ['reduce-taxes', 'tuition'],
    checks: [
      fieldCheck('In the first four years of college', 'enrollment', {
        met: ['undergraduate', 'trade'],
        conflict: ['graduate', 'high-school'],
      }),
      fieldCheck('Enrolled at least half-time', 'enrollmentLoad', {
        met: ['full-time', 'three-quarter', 'half-time'],
        conflict: ['less-than-half'],
      }),
      fieldCheck('Has not completed a bachelor’s degree', 'degree', {
        met: ['none', 'high-school', 'some-college', 'associate'],
        conflict: ['bachelor', 'graduate'],
      }),
      UNDER_INCOME_LIMIT,
    ],
    verify: [{ text: 'The credit has not already been claimed for this student for four tax years' }],
  },
  'student-loan-interest': {
    goals: ['reduce-taxes', 'loan-relief'],
    checks: [ATTENDED_COLLEGE, UNDER_INCOME_LIMIT],
    verify: [{ text: 'Paid interest on a qualified student loan during the tax year', critical: true }],
  },
};

const NO_RULE = { goals: [], checks: [], verify: [] };

// Evaluates one opportunity against the profile. Pure; never mutates inputs.
export function evaluateOpportunity(profile, opportunity) {
  const rule = MATCH_RULES[opportunity.id] ?? NO_RULE;
  const checks = rule.checks.map((check) => ({ label: check.label, ...check.evaluate(profile) }));
  const met = checks.filter((c) => c.state === 'met').length;
  const conflicts = checks.filter((c) => c.state === 'conflict').length;
  const unknown = checks.filter((c) => c.state === 'unknown').length;
  const hasCritical = rule.verify.some((v) => v.critical);

  let status;
  if (conflicts > 0) status = 'mismatch';
  else if (met === 0) status = 'needs-info';
  else if (unknown > 0 || hasCritical) status = 'possible';
  else status = 'profile-match';

  const goalMatch = profile.goal != null && rule.goals.includes(profile.goal);
  return {
    status,
    ...MATCH_STATUS[status],
    checks,
    verify: rule.verify,
    counts: { met, conflicts, unknown },
    goalMatch,
    goalNote: goalMatch ? `Matches your goal: ${optionLabel('goal', profile.goal)}` : null,
  };
}

// Returns every opportunity with its `match`, ranked: status first, then goal
// alignment, then how many checks were met, then catalog order.
export function rankOpportunities(profile, opportunities) {
  return opportunities
    .map((opportunity, index) => ({ ...opportunity, match: evaluateOpportunity(profile, opportunity), index }))
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.match.status) - STATUS_ORDER.indexOf(b.match.status) ||
        Number(b.match.goalMatch) - Number(a.match.goalMatch) ||
        b.match.counts.met - a.match.counts.met ||
        a.index - b.index
    );
}

// My Radar recommendations: only profile matches and possible matches.
// An empty profile therefore returns nothing instead of "everything".
export function getRecommendations(profile, opportunities) {
  return rankOpportunities(profile, opportunities).filter(
    (o) => o.match.status === 'profile-match' || o.match.status === 'possible'
  );
}

export function countByStatus(profile, opportunities) {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
  for (const opportunity of opportunities) counts[evaluateOpportunity(profile, opportunity).status] += 1;
  return counts;
}
