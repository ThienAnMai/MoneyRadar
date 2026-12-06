// Per-profile user data and the reducer that changes it. Pure functions only,
// so the rules are unit-tested and shared by every view.

import { OPPORTUNITY_IDS } from '../data/opportunities.js';
import { emptyProfile, normalizeProfile, sanitizeProfile } from '../lib/profile.js';

// At most three opportunities can be compared side by side (C02).
export const MAX_COMPARE = 3;

export const DEFAULT_PURSUIT_STEPS = ['Check eligibility', 'Gather documents', 'Submit application'];

// A brand-new profile or guest: nothing answered, saved, compared or started.
export function initialUserData() {
  return { profile: emptyProfile(), profileUpdatedAt: null, savedIds: [], compareIds: [], pursuits: [] };
}

const uniqueKnownIds = (ids) =>
  Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === 'string' && OPPORTUNITY_IDS.has(id)))] : [];

function sanitizePursuit(raw) {
  if (!raw || typeof raw !== 'object' || !OPPORTUNITY_IDS.has(raw.id) || !Array.isArray(raw.steps)) return null;
  const steps = raw.steps
    .filter((s) => s && typeof s.id === 'string' && typeof s.label === 'string')
    .map((s) => {
      const step = { id: s.id, label: s.label, checked: s.checked === true };
      for (const key of ['detail', 'link', 'after']) if (typeof s[key] === 'string') step[key] = s[key];
      if (s.source === 'provider' || s.source === 'planning') step.source = s.source;
      return step;
    });
  if (steps.length === 0) return null;
  return {
    id: raw.id,
    title: typeof raw.title === 'string' ? raw.title : raw.id,
    category: typeof raw.category === 'string' ? raw.category : 'OTHER',
    steps,
    expanded: raw.expanded === true,
    ...(raw.kind === 'provider-based' || raw.kind === 'general' ? { kind: raw.kind } : {}),
    ...(typeof raw.note === 'string' ? { note: raw.note } : {}),
  };
}

// Validates stored data. Unknown or removed opportunity IDs (such as the
// retired placeholder entries) are dropped; nothing else is invented.
export function sanitizeUserData(raw) {
  if (!raw || typeof raw !== 'object') return initialUserData();
  const savedIds = uniqueKnownIds(raw.savedIds);
  const seenPursuits = new Set();
  const pursuits = (Array.isArray(raw.pursuits) ? raw.pursuits : [])
    .map(sanitizePursuit)
    .filter((p) => p && !seenPursuits.has(p.id) && seenPursuits.add(p.id));
  return {
    profile: sanitizeProfile(raw.profile),
    profileUpdatedAt: typeof raw.profileUpdatedAt === 'string' ? raw.profileUpdatedAt : null,
    savedIds,
    compareIds: uniqueKnownIds(raw.compareIds).filter((id) => savedIds.includes(id)).slice(0, MAX_COMPARE),
    pursuits,
  };
}

export function userDataReducer(state, action) {
  switch (action.type) {
    case 'load':
      return sanitizeUserData(action.data);

    case 'profile/save':
      return { ...state, profile: normalizeProfile(action.profile), profileUpdatedAt: action.at };

    case 'saved/add':
      return state.savedIds.includes(action.id) ? state : { ...state, savedIds: [...state.savedIds, action.id] };

    // Removing a saved item also removes it from the comparison.
    case 'saved/remove':
      return {
        ...state,
        savedIds: state.savedIds.filter((id) => id !== action.id),
        compareIds: state.compareIds.filter((id) => id !== action.id),
      };

    // Comparing an item also saves it. Ignored when the comparison is full;
    // the UI explains the limit and offers Replace instead.
    case 'compare/add':
      if (state.compareIds.includes(action.id) || state.compareIds.length >= MAX_COMPARE) {
        return state;
      }
      return {
        ...state,
        savedIds: state.savedIds.includes(action.id) ? state.savedIds : [...state.savedIds, action.id],
        compareIds: state.compareIds.includes(action.id) ? state.compareIds : [...state.compareIds, action.id],
      };

    // Undo for "Remove": puts the item back at its previous positions without
    // touching anything the user changed since. Indexes are clamped.
    case 'saved/restore': {
      const insertAt = (list, id, index) => {
        if (list.includes(id)) return list;
        const next = [...list];
        next.splice(Math.min(Math.max(index, 0), next.length), 0, id);
        return next;
      };
      const savedIds = insertAt(state.savedIds, action.id, action.savedIndex);
      const compareIds = action.compareIndex >= 0 ? insertAt(state.compareIds, action.id, action.compareIndex) : state.compareIds;
      return { ...state, savedIds, compareIds };
    }

    // Swaps one compared opportunity for another in the same column position.
    // The replaced item stays saved; the new one is saved if it was not.
    case 'compare/replace': {
      const { oldId, newId } = action;
      if (!state.compareIds.includes(oldId) || state.compareIds.includes(newId) || oldId === newId) return state;
      return {
        ...state,
        savedIds: state.savedIds.includes(newId) ? state.savedIds : [...state.savedIds, newId],
        compareIds: state.compareIds.map((id) => (id === oldId ? newId : id)),
      };
    }

    case 'compare/remove':
      return { ...state, compareIds: state.compareIds.filter((id) => id !== action.id) };

    // New pursuits start with every step unchecked; an existing one is expanded.
    case 'pursuit/start': {
      const { opportunity } = action;
      if (state.pursuits.some((p) => p.id === opportunity.id)) {
        return { ...state, pursuits: state.pursuits.map((p) => (p.id === opportunity.id ? { ...p, expanded: true } : p)) };
      }
      // action.checklist comes from lib/checklists.js; every step starts unchecked.
      const steps = action.checklist?.steps?.length
        ? action.checklist.steps.map((step) => ({ ...step, checked: false }))
        : DEFAULT_PURSUIT_STEPS.map((label, i) => ({ id: `s${i + 1}`, label, checked: false }));
      const pursuit = {
        id: opportunity.id,
        title: opportunity.title,
        category: opportunity.category,
        steps,
        expanded: true,
        ...(action.checklist?.kind ? { kind: action.checklist.kind, note: action.checklist.note } : {}),
      };
      return { ...state, pursuits: [...state.pursuits, pursuit] };
    }

    // Stop tracking. Saved and comparison selections are not touched.
    // onlyIfUntouched (used by "Undo" right after tracking) keeps a checklist
    // the user has already started, so Undo never discards new progress.
    case 'pursuit/stop': {
      const pursuit = state.pursuits.find((p) => p.id === action.id);
      if (!pursuit || (action.onlyIfUntouched && pursuit.steps.some((st) => st.checked))) return state;
      return { ...state, pursuits: state.pursuits.filter((p) => p.id !== action.id) };
    }

    // Undo for Stop tracking: puts the checklist back with its progress, at its
    // previous position. Ignored if the opportunity was tracked again since.
    case 'pursuit/restore': {
      if (state.pursuits.some((p) => p.id === action.pursuit.id)) return state;
      const pursuits = [...state.pursuits];
      pursuits.splice(Math.min(Math.max(action.index ?? pursuits.length, 0), pursuits.length), 0, action.pursuit);
      return { ...state, pursuits };
    }

    case 'pursuit/toggleStep':
      return {
        ...state,
        pursuits: state.pursuits.map((p) =>
          p.id !== action.pursuitId
            ? p
            : { ...p, steps: p.steps.map((s) => (s.id === action.stepId ? { ...s, checked: !s.checked } : s)) }
        ),
      };

    case 'pursuit/toggleExpand':
      return {
        ...state,
        pursuits: state.pursuits.map((p) => (p.id === action.pursuitId ? { ...p, expanded: !p.expanded } : p)),
      };

    default:
      return state;
  }
}
