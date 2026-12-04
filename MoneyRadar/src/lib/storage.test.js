import { describe, expect, it } from 'vitest';
import { initialUserData, userDataReducer } from '../state/appState.js';
import { GUEST_ID, createStore } from './storage.js';

// Minimal in-memory stand-in for window.localStorage.
function fakeLocalStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    keys: () => [...map.keys()],
    values: () => [...map.values()],
  };
}

const throwingStorage = () => ({
  getItem() {
    throw new Error('blocked');
  },
  setItem() {
    throw new Error('QuotaExceededError');
  },
  removeItem() {
    throw new Error('blocked');
  },
});

const withSaved = (id) => userDataReducer(initialUserData(), { type: 'saved/add', id });

describe('local demo profile storage', () => {
  it('persists data across a "refresh" (a new store over the same storage)', () => {
    const backend = fakeLocalStorage();
    const first = createStore(backend);
    const alex = first.createProfile('Alex');
    first.setSession(alex.id);
    first.saveUserData(alex.id, withSaved('texas-grant'));

    const afterReload = createStore(backend);
    expect(afterReload.getSession()).toBe(alex.id);
    expect(afterReload.listProfiles().map((p) => p.name)).toEqual(['Alex']);
    expect(afterReload.loadUserData(alex.id).savedIds).toEqual(['texas-grant']);
  });

  it('keeps profiles separate and starts new profiles empty', () => {
    const store = createStore(fakeLocalStorage());
    const alex = store.createProfile('Alex');
    const sam = store.createProfile('Sam');
    store.saveUserData(alex.id, userDataReducer(initialUserData(), { type: 'compare/add', id: 'esa-foundation' }));
    expect(store.loadUserData(sam.id)).toEqual(initialUserData());
    expect(store.loadUserData(alex.id).compareIds).toEqual(['esa-foundation']);
  });

  it('never stores passwords or emails', () => {
    const backend = fakeLocalStorage();
    const store = createStore(backend);
    const p = store.createProfile('Alex');
    store.saveUserData(p.id, withSaved('texas-grant'));
    expect(Object.keys(p).sort()).toEqual(['createdAt', 'id', 'name']);
    expect([...backend.keys(), ...backend.values()].join(' ')).not.toMatch(/password|email/i);
  });

  it('deleting a profile removes its data and ends its session', () => {
    const store = createStore(fakeLocalStorage());
    const alex = store.createProfile('Alex');
    store.setSession(alex.id);
    store.saveUserData(alex.id, withSaved('texas-grant'));
    store.deleteProfile(alex.id);
    expect(store.listProfiles()).toEqual([]);
    expect(store.getSession()).toBeNull();
    expect(store.loadUserData(alex.id)).toEqual(initialUserData());
  });

  it('supports a guest session whose data can be cleared', () => {
    const store = createStore(fakeLocalStorage());
    store.setSession(GUEST_ID);
    store.saveUserData(GUEST_ID, withSaved('texas-grant'));
    expect(store.getSession()).toBe(GUEST_ID);
    store.clearUserData(GUEST_ID);
    expect(store.loadUserData(GUEST_ID)).toEqual(initialUserData());
    expect(store.listProfiles()).toEqual([]); // the guest is never listed as a profile
  });

  it('ignores a session that points to a deleted or unknown profile', () => {
    const backend = fakeLocalStorage();
    backend.setItem('moneyradar.v1.session', JSON.stringify('p_missing'));
    expect(createStore(backend).getSession()).toBeNull();
  });

  it('treats corrupted stored JSON as missing', () => {
    const backend = fakeLocalStorage();
    backend.setItem('moneyradar.v1.profiles', '{not json');
    backend.setItem('moneyradar.v1.data.p_x', '{not json');
    const store = createStore(backend);
    expect(store.listProfiles()).toEqual([]);
    expect(store.loadUserData('p_x')).toEqual(initialUserData());
  });

  it('keeps working in memory when storage is blocked, and reports it', () => {
    const store = createStore(throwingStorage());
    expect(store.isPersistent()).toBe(false); // detected up front by the probe
    const alex = store.createProfile('Alex');
    expect(store.listProfiles().map((p) => p.name)).toEqual(['Alex']);
    store.saveUserData(alex.id, withSaved('texas-grant'));
    expect(store.loadUserData(alex.id).savedIds).toEqual(['texas-grant']);
  });

  it('works with no storage at all', () => {
    const store = createStore(null);
    expect(store.isPersistent()).toBe(false);
    const p = store.createProfile('Alex');
    expect(store.listProfiles()).toEqual([p]);
  });
});

describe('comparison persistence (C02)', () => {
  it('keeps comparison selections per profile across a reload', () => {
    const backend = fakeLocalStorage();
    const store = createStore(backend);
    const alex = store.createProfile('Alex');
    const sam = store.createProfile('Sam');
    const alexData = [
      { type: 'compare/add', id: 'texas-grant' },
      { type: 'compare/add', id: 'frost-bank' },
    ].reduce(userDataReducer, initialUserData());
    store.saveUserData(alex.id, alexData);
    store.saveUserData(sam.id, userDataReducer(initialUserData(), { type: 'compare/add', id: 'esa-foundation' }));
    const reloaded = createStore(backend);
    expect(reloaded.loadUserData(alex.id).compareIds).toEqual(['texas-grant', 'frost-bank']);
    expect(reloaded.loadUserData(sam.id).compareIds).toEqual(['esa-foundation']);
  });
});

describe('tracking persistence across profile switching (D01)', () => {
  it('keeps each profile’s checklist progress separate', () => {
    const backend = fakeLocalStorage();
    const store = createStore(backend);
    const alex = store.createProfile('Alex');
    const sam = store.createProfile('Sam');
    const grant = { id: 'texas-grant', title: 'TEXAS Grant', category: 'EDUCATION' };
    let alexData = userDataReducer(initialUserData(), { type: 'pursuit/start', opportunity: grant });
    alexData = userDataReducer(alexData, { type: 'pursuit/toggleStep', pursuitId: 'texas-grant', stepId: 's1' });
    store.saveUserData(alex.id, alexData);
    store.setSession(sam.id); // switch profile
    store.saveUserData(sam.id, initialUserData());
    const reloaded = createStore(backend);
    expect(reloaded.loadUserData(alex.id).pursuits[0].steps[0].checked).toBe(true);
    expect(reloaded.loadUserData(sam.id).pursuits).toEqual([]);
    expect(reloaded.getSession()).toBe(sam.id);
  });
});
