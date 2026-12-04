import { describe, expect, it } from 'vitest';
import {
  emptyProfile,
  hasAnyAnswer,
  normalizeProfile,
  optionLabel,
  profileCompleteness,
  sanitizeProfile,
  validateProfileName,
} from './profile.js';

describe('profile defaults', () => {
  it('starts with every answer unset', () => {
    const p = emptyProfile();
    expect(Object.values(p).every((v) => v === null)).toBe(true);
    expect(hasAnyAnswer(p)).toBe(false);
    expect(optionLabel('location', p.location)).toBe('Not set');
  });

  it('drops unknown fields and values, including the old assumed defaults', () => {
    const legacy = { employment: 'Part-time', education: 'College student', income: 'Under $30,000', location: 'Texas', experience: 'Entry-level', goal: 'Tuition support' };
    expect(sanitizeProfile(legacy)).toEqual(emptyProfile());
    expect(sanitizeProfile(null)).toEqual(emptyProfile());
    expect(sanitizeProfile({ location: 'texas' }).location).toBe('texas');
  });

  it('clears the course-load answer when the user is no longer enrolled', () => {
    const p = normalizeProfile({ ...emptyProfile(), enrollment: 'not-enrolled', enrollmentLoad: 'full-time' });
    expect(p.enrollmentLoad).toBeNull();
    const enrolled = normalizeProfile({ ...emptyProfile(), enrollment: 'undergraduate', enrollmentLoad: 'full-time' });
    expect(enrolled.enrollmentLoad).toBe('full-time');
  });

  it('counts completeness over applicable questions only', () => {
    expect(profileCompleteness(emptyProfile())).toEqual({ answered: 0, total: 6, complete: false });
    const enrolled = { ...emptyProfile(), enrollment: 'undergraduate', location: 'prefer-not' };
    expect(profileCompleteness(enrolled)).toEqual({ answered: 2, total: 7, complete: false });
  });
});

describe('profile name validation', () => {
  const existing = [{ id: 'a', name: 'Alex' }];

  it('requires a non-blank name', () => {
    expect(validateProfileName('', existing)).toMatch(/Enter a profile name/);
    expect(validateProfileName('    ', existing)).toMatch(/Enter a profile name/);
    expect(validateProfileName(undefined, existing)).toMatch(/Enter a profile name/);
  });

  it('rejects names over the length limit', () => {
    expect(validateProfileName('x'.repeat(41), existing)).toMatch(/40 characters/);
    expect(validateProfileName('x'.repeat(40), existing)).toBeNull();
  });

  it('rejects duplicate names case-insensitively, but not the profile itself', () => {
    expect(validateProfileName('  alex ', existing)).toMatch(/already exists/);
    expect(validateProfileName('Alex', existing, 'a')).toBeNull();
    expect(validateProfileName('Sam', existing)).toBeNull();
  });
});
