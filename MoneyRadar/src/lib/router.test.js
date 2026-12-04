import { describe, expect, it } from 'vitest';
import { formatPath, parseHash } from './router.js';

describe('hash routes', () => {
  it('parses the landing and profile screens', () => {
    expect(parseHash('')).toEqual({ name: 'landing' });
    expect(parseHash('#/')).toEqual({ name: 'landing' });
    expect(parseHash('#/create')).toEqual({ name: 'create' });
    expect(parseHash('#/profiles')).toEqual({ name: 'profiles' });
  });

  it('parses tabs and opportunity deep links', () => {
    expect(parseHash('#/explore')).toEqual({ name: 'app', tab: 'explore', itemId: null });
    expect(parseHash('#/tracking/')).toEqual({ name: 'app', tab: 'tracking', itemId: null });
    expect(parseHash('#/radar/texas-grant')).toEqual({ name: 'app', tab: 'radar', itemId: 'texas-grant' });
  });

  it('marks anything else as unknown', () => {
    expect(parseHash('#/active')).toEqual({ name: 'unknown' });
    expect(parseHash('#/explore/a/b')).toEqual({ name: 'unknown' });
    expect(parseHash('#/create/extra')).toEqual({ name: 'unknown' });
  });

  it('round-trips through formatPath', () => {
    for (const hash of ['#/', '#/create', '#/profiles', '#/compare', '#/explore/esa-foundation']) {
      expect(`#${formatPath(parseHash(hash))}`).toBe(hash);
    }
  });
});
