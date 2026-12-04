// Browser-local persistence for demo profiles.
//
// Money Radar has no backend. Profiles and their progress are stored only in
// this browser's localStorage, one key per profile so profiles stay separate:
//   moneyradar.v1.profiles     -> [{ id, name, createdAt }]
//   moneyradar.v1.session      -> active profile id, or "guest"
//   moneyradar.v1.data.<id>    -> that profile's answers, saved items and progress
// No passwords, emails or other credentials are collected or stored.
//
// Every access is wrapped in try/catch. If storage is blocked or full, values
// are kept in memory so the app keeps working for the current visit, and
// `isPersistent()` reports false so the UI can tell the user.

import { sanitizeUserData } from '../state/appState.js';

export const STORAGE_PREFIX = 'moneyradar.v1';
export const GUEST_ID = 'guest';
const PROFILES_KEY = `${STORAGE_PREFIX}.profiles`;
const SESSION_KEY = `${STORAGE_PREFIX}.session`;
const dataKey = (id) => `${STORAGE_PREFIX}.data.${id}`;

function defaultBackend() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // Accessing localStorage itself can throw (blocked cookies).
  }
}

function newId() {
  try {
    if (globalThis.crypto?.randomUUID) return `p_${globalThis.crypto.randomUUID()}`;
  } catch {
    // Fall through to the timestamp-based id.
  }
  return `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createStore(backend = defaultBackend()) {
  const memory = new Map();
  let persistent = Boolean(backend);
  // Probe once so the UI can warn before the user's first change is lost.
  if (backend) {
    try {
      backend.setItem(`${STORAGE_PREFIX}.probe`, '1');
      backend.removeItem(`${STORAGE_PREFIX}.probe`);
    } catch {
      persistent = false;
    }
  }

  const read = (key) => {
    if (memory.has(key)) return memory.get(key);
    if (!backend) return null;
    try {
      const raw = backend.getItem(key);
      return raw == null ? null : JSON.parse(raw);
    } catch {
      return null; // Unreadable or corrupted value: treat as missing.
    }
  };

  const write = (key, value) => {
    if (backend) {
      try {
        if (value == null) backend.removeItem(key);
        else backend.setItem(key, JSON.stringify(value));
        memory.delete(key);
        return true;
      } catch {
        persistent = false;
      }
    }
    memory.set(key, value ?? null);
    return false;
  };

  const listProfiles = () => {
    const raw = read(PROFILES_KEY);
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (p) => p && typeof p.id === 'string' && p.id !== GUEST_ID && typeof p.name === 'string' && p.name.trim()
    );
  };

  return {
    isPersistent: () => persistent,

    listProfiles,

    createProfile(name, createdAt = new Date().toISOString()) {
      const profile = { id: newId(), name, createdAt };
      write(PROFILES_KEY, [...listProfiles(), profile]);
      return profile;
    },

    deleteProfile(id) {
      write(PROFILES_KEY, listProfiles().filter((p) => p.id !== id));
      write(dataKey(id), null);
      if (read(SESSION_KEY) === id) write(SESSION_KEY, null);
    },

    // Returns the stored session only if it still points to a real profile.
    getSession() {
      const id = read(SESSION_KEY);
      if (id === GUEST_ID) return GUEST_ID;
      return listProfiles().some((p) => p.id === id) ? id : null;
    },

    setSession(id) {
      write(SESSION_KEY, id ?? null);
    },

    loadUserData(id) {
      return sanitizeUserData(read(dataKey(id)));
    },

    saveUserData(id, data) {
      return write(dataKey(id), data);
    },

    clearUserData(id) {
      write(dataKey(id), null);
    },
  };
}
