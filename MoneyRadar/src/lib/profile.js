// Profile questionnaire definition shared by profile creation and editing.
//
// Every answer starts as null ("Not set"). Only questions that the matching
// rules in recommendations.js actually use are asked. "Prefer not to say" and
// "Not sure" are stored as answers but never treated as facts by matching.

export const PREFER_NOT = 'prefer-not';
export const NOT_SURE = 'not-sure';

export const PROFILE_FIELDS = [
  {
    key: 'location',
    label: 'Where do you live?',
    shortLabel: 'Location',
    help: 'Some programs are limited to Texas residents or to people living in the U.S.',
    options: [
      { value: 'texas', label: 'Texas' },
      { value: 'other-us', label: 'Another U.S. state' },
      { value: 'outside-us', label: 'Outside the U.S.' },
      { value: PREFER_NOT, label: 'Prefer not to say' },
    ],
  },
  {
    key: 'enrollment',
    label: 'Are you currently enrolled in school?',
    shortLabel: 'Enrollment',
    help: 'Many scholarships and grants require current enrollment at a particular kind of school.',
    options: [
      { value: 'high-school', label: 'Yes, in high school' },
      { value: 'undergraduate', label: 'Yes, in an undergraduate program (college or university)' },
      { value: 'trade', label: 'Yes, in a trade or technical school' },
      { value: 'graduate', label: 'Yes, in a graduate program' },
      { value: 'not-enrolled', label: 'Not currently enrolled' },
      { value: PREFER_NOT, label: 'Prefer not to say' },
    ],
  },
  {
    key: 'enrollmentLoad',
    label: 'How many courses do you take each term?',
    shortLabel: 'Course load',
    help: 'Some aid requires full-time or three-quarter-time enrollment. Your school defines these levels.',
    appliesWhen: (profile) => ['undergraduate', 'trade', 'graduate'].includes(profile.enrollment),
    options: [
      { value: 'full-time', label: 'Full-time' },
      { value: 'three-quarter', label: 'Three-quarter time' },
      { value: 'half-time', label: 'Half-time' },
      { value: 'less-than-half', label: 'Less than half-time' },
      { value: NOT_SURE, label: 'Not sure' },
    ],
  },
  {
    key: 'degree',
    label: 'Highest education you have completed',
    shortLabel: 'Completed education',
    help: 'This is separate from current enrollment. Some grants are only for students working on a first undergraduate degree.',
    options: [
      { value: 'none', label: 'No high school diploma yet' },
      { value: 'high-school', label: 'High school diploma or GED' },
      { value: 'some-college', label: 'Some college, no degree' },
      { value: 'associate', label: 'Associate degree' },
      { value: 'bachelor', label: "Bachelor's degree" },
      { value: 'graduate', label: 'Graduate degree' },
      { value: PREFER_NOT, label: 'Prefer not to say' },
    ],
  },
  {
    key: 'employment',
    label: 'What is your main work situation?',
    shortLabel: 'Work',
    help: 'Choose your primary job. Some benefits are only offered to people employed by a participating company.',
    options: [
      { value: 'full-time', label: 'Employed full-time' },
      { value: 'part-time', label: 'Employed part-time' },
      { value: 'self-employed', label: 'Self-employed or freelance' },
      { value: 'not-working', label: 'Not currently working' },
      { value: PREFER_NOT, label: 'Prefer not to say' },
    ],
  },
  {
    key: 'income',
    label: 'Yearly household income, before taxes',
    shortLabel: 'Household income',
    help: 'Need-based aid usually looks at total household income per year. If you file taxes on your own, use your own income.',
    options: [
      { value: 'under-30k', label: 'Under $30,000 a year' },
      { value: '30k-60k', label: '$30,000 to $59,999 a year' },
      { value: '60k-plus', label: '$60,000 or more a year' },
      { value: NOT_SURE, label: 'Not sure' },
      { value: PREFER_NOT, label: 'Prefer not to say' },
    ],
  },
  {
    key: 'goal',
    label: 'What are you mainly looking for?',
    shortLabel: 'Main goal',
    help: 'Used only to rank results. It never hides an opportunity.',
    options: [
      { value: 'tuition', label: 'Help paying tuition' },
      { value: 'career-training', label: 'Career or job training' },
      { value: 'reduce-taxes', label: 'Lower my taxes' },
      { value: 'loan-relief', label: 'Student loan relief' },
      { value: 'general', label: 'General financial help' },
      { value: 'other', label: 'Something else or not sure' },
    ],
  },
];

export const PROFILE_KEYS = PROFILE_FIELDS.map((f) => f.key);
const FIELD_BY_KEY = Object.fromEntries(PROFILE_FIELDS.map((f) => [f.key, f]));

export function emptyProfile() {
  return Object.fromEntries(PROFILE_KEYS.map((key) => [key, null]));
}

// Keeps only known keys with listed values; anything else becomes null.
// Older saved profiles (for example with the removed "experience" field or
// free-text values) therefore never leak assumptions into matching.
export function sanitizeProfile(raw) {
  const clean = emptyProfile();
  if (!raw || typeof raw !== 'object') return clean;
  for (const field of PROFILE_FIELDS) {
    const value = raw[field.key];
    if (field.options.some((o) => o.value === value)) clean[field.key] = value;
  }
  return normalizeProfile(clean);
}

export function isFieldApplicable(field, profile) {
  return !field.appliesWhen || field.appliesWhen(profile);
}

export function applicableFields(profile) {
  return PROFILE_FIELDS.filter((f) => isFieldApplicable(f, profile));
}

// Answered = any explicit choice, including "Prefer not to say".
export function profileCompleteness(profile) {
  const fields = applicableFields(profile);
  const answered = fields.filter((f) => profile[f.key] != null).length;
  return { answered, total: fields.length, complete: answered === fields.length };
}

export function hasAnyAnswer(profile) {
  return PROFILE_KEYS.some((key) => profile[key] != null);
}

export function optionLabel(key, value) {
  if (value == null) return 'Not set';
  return FIELD_BY_KEY[key]?.options.find((o) => o.value === value)?.label ?? 'Not set';
}

// Clears answers to questions that no longer apply (e.g. course load after
// choosing "Not currently enrolled") so hidden answers never affect matching.
export function normalizeProfile(profile) {
  const next = { ...profile };
  for (const field of PROFILE_FIELDS) {
    if (!isFieldApplicable(field, next)) next[field.key] = null;
  }
  return next;
}

export function profilesEqual(a, b) {
  return PROFILE_KEYS.every((key) => (a[key] ?? null) === (b[key] ?? null));
}

// --- Local demo profile names -------------------------------------------

export const NAME_MAX_LENGTH = 40;

export function cleanProfileName(rawName) {
  return typeof rawName === 'string' ? rawName.trim().replace(/\s+/g, ' ') : '';
}

// Returns an error message, or null when the name is acceptable.
export function validateProfileName(rawName, existingProfiles = [], ownId = null) {
  const name = cleanProfileName(rawName);
  if (!name) return 'Enter a profile name.';
  if (name.length > NAME_MAX_LENGTH) return `Use ${NAME_MAX_LENGTH} characters or fewer.`;
  const taken = existingProfiles.some(
    (p) => p.id !== ownId && p.name.toLowerCase() === name.toLowerCase()
  );
  if (taken) return 'A profile with this name already exists in this browser. Open it instead, or choose another name.';
  return null;
}
