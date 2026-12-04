import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import CompareTable from './components/CompareTable.jsx';
import HelpDialog from './components/HelpDialog.jsx';
import PageHeader from './components/PageHeader.jsx';
import LandingPage from './components/LandingPage.jsx';
import ProfileMenu from './components/ProfileMenu.jsx';
import PursuitCard from './components/PursuitCard.jsx';
import MatchBadge from './components/MatchBadge.jsx';
import OpportunityCard from './components/OpportunityCard.jsx';
import OpportunityDetails from './components/OpportunityDetails.jsx';
import ProfileForm from './components/ProfileForm.jsx';
import { CreateProfileScreen, ProfilePickerScreen } from './components/ProfileScreens.jsx';
import Toast from './components/Toast.jsx';
import WelcomeGuide from './components/WelcomeGuide.jsx';
import { useToast } from './components/useToast.js';
import { CATEGORIES, OPPORTUNITIES, findOpportunity } from './data/opportunities.js';
import { buildChecklist, progressOf, unmetPrerequisite } from './lib/checklists.js';
import { SORT_OPTIONS, filterOpportunities, sortOpportunities } from './lib/explore.js';
import { useModalFocus } from './lib/useModalFocus.js';
import { deadlineInfo, formatAmount } from './lib/format.js';
import {
  applicableFields,
  cleanProfileName,
  hasAnyAnswer,
  optionLabel,
  profileCompleteness,
  profilesEqual,
} from './lib/profile.js';
import { formatPath, useHashRoute } from './lib/router.js';
import { GUEST_ID, createStore } from './lib/storage.js';
import { MATCH_STATUS, STATUS_ORDER, countByStatus, evaluateOpportunity, getRecommendations } from './recommendations.js';
import { MAX_COMPARE, initialUserData, userDataReducer } from './state/appState.js';
import {
  ArrowRightIcon,
  CheckIcon,
  ChecklistIcon,
  CloseIcon,
  CompareIcon,
  ExploreIcon,
  HelpIcon,
  PlusIcon,
  RadarIcon,
  SearchIcon,
} from './components/icons.jsx';

const TABS = [
  { id: 'explore', label: 'Explore', shortLabel: 'Explore', Icon: ExploreIcon },
  { id: 'radar', label: 'My Radar', shortLabel: 'My Radar', Icon: RadarIcon },
  { id: 'compare', label: 'Compare & Plan', shortLabel: 'Compare', Icon: CompareIcon },
  { id: 'tracking', label: 'Tracking', shortLabel: 'Tracking', Icon: ChecklistIcon },
];
const TAB_LABELS = Object.fromEntries(TABS.map((t) => [t.id, t.label]));
const GUIDE_DISMISSED_KEY = 'moneyradar.guideDismissed';
const store = createStore();
const formatUpdated = (iso) => {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null;
};
const EXPLORE_CATEGORIES = [{ id: 'ALL', label: 'All', description: 'Every opportunity in Money Radar.' }, ...CATEGORIES];

function readGuideDismissed() {
  try {
    return localStorage.getItem(GUIDE_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const { route, navigate } = useHashRoute();
  const [sessionId, setSessionId] = useState(() => store.getSession()); // local profile id, GUEST_ID, or null
  const [profiles, setProfiles] = useState(() => store.listProfiles());
  const [userData, dispatch] = useReducer(userDataReducer, sessionId, (id) => (id ? store.loadUserData(id) : initialUserData()));
  const pendingPathRef = useRef(null); // deep link to open after choosing a profile
  const [showGuide, setShowGuide] = useState(() => !readGuideDismissed());
  const [exploreSearch, setExploreSearch] = useState('');
  const [exploreCategory, setExploreCategory] = useState('ALL');
  const [exploreSort, setExploreSort] = useState('relevance');
  const [exploreSavedOnly, setExploreSavedOnly] = useState(false);
  const [exploreHideMismatches, setExploreHideMismatches] = useState(false);
  const exploreSearchRef = useRef(null);
  const { toast, showToast, dismissToast } = useToast();
  const modalCloseRef = useRef(null);
  const detailsOpenedInAppRef = useRef(false);
  const profileEditorRef = useRef(null);
  const detailsDialogRef = useRef(null);
  const userDataRef = useRef(null); // latest data for delayed toast actions (Undo)
  const [helpTopic, setHelpTopic] = useState(null); // open Help dialog topic, or null
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(userData.profile); // questionnaire edits, applied on Save

  const { profile, savedIds: queueIds, compareIds, pursuits: activePursuits } = userData;
  const isGuest = sessionId === GUEST_ID;
  const currentProfileName = isGuest ? 'Guest' : (profiles.find((p) => p.id === sessionId)?.name ?? '');
  const activeTab = route.name === 'app' ? route.tab : 'explore';
  const selectedOpportunity = route.name === 'app' && route.itemId ? findOpportunity(route.itemId) : null;
  const opportunitiesList = OPPORTUNITIES;
  const profileStarted = hasAnyAnswer(profile);
  const completeness = profileCompleteness(profile);
  const storagePersistent = store.isPersistent(); // false once a write fails; re-read every render

  useEffect(() => {
    userDataRef.current = userData;
  });

  // Persist the active profile's data whenever it changes.
  useEffect(() => {
    if (!sessionId) return;
    store.saveUserData(sessionId, userData);
  }, [sessionId, userData]);

  // Route guards: unknown URLs, app pages without a profile, stale item links.
  useEffect(() => {
    if (route.name === 'unknown') {
      navigate(sessionId ? '/explore' : '/', { replace: true });
    } else if (route.name === 'app' && !sessionId) {
      pendingPathRef.current = formatPath(route);
      navigate('/', { replace: true });
    } else if (route.name === 'landing' && sessionId) {
      navigate('/explore', { replace: true });
    } else if (route.name === 'app' && route.itemId && !findOpportunity(route.itemId)) {
      navigate(`/${route.tab}`, { replace: true });
    }
    if (!(route.name === 'app' && route.itemId)) detailsOpenedInAppRef.current = false;
  }, [route, sessionId, navigate]);

  // New page: start at the top (opening or closing details keeps the position).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab, route.name]);

  // Bring the profile editor into view and move focus to it when it opens.
  useEffect(() => {
    if (!isEditingProfile) return;
    profileEditorRef.current?.scrollIntoView({ block: 'start' });
    profileEditorRef.current?.focus({ preventScroll: true });
  }, [isEditingProfile]);

  function resetExploreFilters() {
    setExploreSearch('');
    setExploreCategory('ALL');
    setExploreSort('relevance');
    setExploreSavedOnly(false);
    setExploreHideMismatches(false);
  }

  // One matching function feeds Explore, My Radar, Compare and the details view.
  const matchById = useMemo(
    () => Object.fromEntries(OPPORTUNITIES.map((o) => [o.id, evaluateOpportunity(profile, o)])),
    [profile]
  );
  const recommendations = getRecommendations(profile, opportunitiesList);
  const statusCounts = countByStatus(profile, opportunitiesList);
  // Explore (B03): search + category + saved-only + hide-mismatches, then sort.
  const searchTerm = exploreSearch.trim().toLowerCase();
  const filteredOpportunities = sortOpportunities(
    filterOpportunities(opportunitiesList, {
      search: exploreSearch,
      category: exploreCategory,
      savedOnly: exploreSavedOnly,
      savedIds: queueIds,
      hideMismatches: exploreHideMismatches && profileStarted,
      matchById,
    }),
    exploreSort,
    { matchById }
  );
  const hasExploreFilters =
    searchTerm !== '' || exploreCategory !== 'ALL' || exploreSavedOnly || (exploreHideMismatches && profileStarted);
  // "See all / Browse Explore" links from other tabs promise the full list, so clear any leftover filters.
  const browseAllInExplore = () => {
    resetExploreFilters();
    navigateTo('explore');
  };
  const clearExploreSearch = () => {
    setExploreSearch('');
    exploreSearchRef.current?.focus();
  };
  const exploreCategoryInfo = EXPLORE_CATEGORIES.find((c) => c.id === exploreCategory);

  const matchSummary = (answers) => {
    if (!hasAnyAnswer(answers)) return 'Answer at least one question to see matches.';
    const c = countByStatus(answers, OPPORTUNITIES);
    return `${c['profile-match']} profile ${c['profile-match'] === 1 ? 'match' : 'matches'}, ${c.possible} possible, ${c.mismatch} not matching your known answers.`;
  };

  const queuedOpportunities = queueIds.map(findOpportunity).filter(Boolean);
  const comparedOpportunities = compareIds.map(findOpportunity).filter(Boolean);
  const inProgressPursuits = activePursuits.filter((p) => !p.steps.every((s) => s.checked));
  const completedPursuits = activePursuits.filter((p) => p.steps.every((s) => s.checked));

  // --- NAVIGATION ---
  // Leaving the details view for another tab replaces its history entry, so
  // browser Back does not reopen a dialog the user already acted on.
  function navigateTo(tab) {
    if (route.name === 'app' && tab === activeTab && !route.itemId) return;
    navigate(`/${tab}`, { replace: Boolean(route.itemId) });
  }

  const openDetails = (item) => {
    detailsOpenedInAppRef.current = true;
    navigate(`/${activeTab}/${item.id}`);
  };

  const closeDetails = () => {
    if (detailsOpenedInAppRef.current) {
      detailsOpenedInAppRef.current = false;
      window.history.back();
    } else {
      navigate(`/${activeTab}`, { replace: true });
    }
  };

  // --- LOCAL DEMO PROFILES ---
  const startSession = (id, data, destination, message) => {
    store.setSession(id);
    setSessionId(id);
    dispatch({ type: 'load', data });
    setProfiles(store.listProfiles());
    setIsEditingProfile(false);
    resetExploreFilters();
    navigate(pendingPathRef.current ?? destination, { replace: true });
    pendingPathRef.current = null;
    if (message) showToast(message);
  };

  const handleCreateProfile = ({ name, profile: answers, keepGuestProgress }) => {
    const created = store.createProfile(cleanProfileName(name));
    const base = keepGuestProgress ? store.loadUserData(GUEST_ID) : initialUserData();
    const data = hasAnyAnswer(answers) ? { ...base, profile: answers, profileUpdatedAt: new Date().toISOString() } : base;
    if (isGuest) store.clearUserData(GUEST_ID);
    store.saveUserData(created.id, data);
    startSession(
      created.id,
      data,
      '/radar',
      hasAnyAnswer(data.profile)
        ? `Profile created for ${created.name}. ${matchSummary(data.profile)}`
        : `Profile created for ${created.name}. Answer a few questions to see personalized matches.`
    );
  };

  const openProfile = (id) => {
    const name = store.listProfiles().find((p) => p.id === id)?.name;
    startSession(id, store.loadUserData(id), '/explore', name ? `Welcome back, ${name}.` : null);
  };

  const startGuest = () => {
    startSession(GUEST_ID, store.loadUserData(GUEST_ID), '/explore', 'You are browsing as a guest. Create a profile any time to keep your progress.');
  };

  const deleteProfile = (id) => {
    store.deleteProfile(id);
    setProfiles(store.listProfiles());
    showToast('Profile deleted from this browser.', 'info');
  };

  const signOut = () => {
    if (isGuest) {
      const hasProgress = queueIds.length > 0 || activePursuits.length > 0 || hasAnyAnswer(profile);
      if (hasProgress && !window.confirm('Exit guest mode? Your guest answers, saved items and progress will be cleared from this browser.')) {
        return;
      }
      store.clearUserData(GUEST_ID);
    }
    store.setSession(null);
    setSessionId(null);
    dispatch({ type: 'load', data: initialUserData() });
    setIsEditingProfile(false);
    resetExploreFilters();
    pendingPathRef.current = null;
    navigate('/', { replace: true });
  };

  // --- FEEDBACK & GUIDANCE ---
  const dismissGuide = () => {
    setShowGuide(false);
    try {
      localStorage.setItem(GUIDE_DISMISSED_KEY, '1');
    } catch {
      // Storage unavailable (e.g. private mode); the guide just reappears next visit.
    }
  };

  // --- SAVED, COMPARISON AND TRACKING (B04) ---
  // These actions never navigate away. A toast confirms each change and offers
  // Undo that restores the previous order and comparison state.
  const saveItem = (item) => {
    if (queueIds.includes(item.id)) return;
    dispatch({ type: 'saved/add', id: item.id });
    showToast(`Saved ${item.title}.`, 'success', [
      { label: 'Undo', onClick: () => dispatch({ type: 'saved/remove', id: item.id }) },
      { label: 'View saved', onClick: () => navigate('/compare') },
    ]);
  };

  const removeSaved = (item) => {
    const savedIndex = queueIds.indexOf(item.id);
    if (savedIndex < 0) return;
    const compareIndex = compareIds.indexOf(item.id);
    dispatch({ type: 'saved/remove', id: item.id });
    showToast(`Removed ${item.title} from Saved${compareIndex >= 0 ? ' and from your comparison' : ''}.`, 'info', [
      { label: 'Undo', onClick: () => dispatch({ type: 'saved/restore', id: item.id, savedIndex, compareIndex }) },
    ]);
  };

  const toggleSave = (item) => (queueIds.includes(item.id) ? removeSaved(item) : saveItem(item));

  const selectForComparison = (item) => {
    if (compareIds.includes(item.id)) return;
    if (compareIds.length >= MAX_COMPARE) {
      showToast(
        `You can compare up to ${MAX_COMPARE} opportunities at a time, and ${MAX_COMPARE} are selected. Remove one, or use “Replace with…” in Compare & Plan.`,
        'info',
        activeTab === 'compare' && !route.itemId ? [] : [{ label: 'Open Compare & Plan', onClick: () => navigate('/compare') }]
      );
      return;
    }
    const wasSaved = queueIds.includes(item.id);
    dispatch({ type: 'compare/add', id: item.id });
    showToast(`Selected ${item.title} for comparison${wasSaved ? '' : ' and saved it'}.`, 'success', [
      {
        label: 'Undo',
        onClick: () => {
          dispatch({ type: 'compare/remove', id: item.id });
          if (!wasSaved) dispatch({ type: 'saved/remove', id: item.id });
        },
      },
      { label: 'View comparison', onClick: () => navigate('/compare') },
    ]);
  };

  const deselectComparison = (item) => {
    const compareIndex = compareIds.indexOf(item.id);
    if (compareIndex < 0) return;
    dispatch({ type: 'compare/remove', id: item.id });
    showToast(`Removed ${item.title} from your comparison. It is still saved.`, 'info', [
      { label: 'Undo', onClick: () => dispatch({ type: 'saved/restore', id: item.id, savedIndex: 0, compareIndex }) },
    ]);
  };

  // Swap one compared opportunity for another in the same column (C02).
  const replaceInComparison = (oldItem, newId) => {
    const newItem = findOpportunity(newId);
    if (!newItem || compareIds.includes(newId)) return;
    const wasSaved = queueIds.includes(newId);
    dispatch({ type: 'compare/replace', oldId: oldItem.id, newId });
    showToast(`Replaced ${oldItem.title} with ${newItem.title}. ${oldItem.title} is still saved.`, 'success', [
      {
        label: 'Undo',
        onClick: () => {
          dispatch({ type: 'compare/replace', oldId: newId, newId: oldItem.id });
          if (!wasSaved) dispatch({ type: 'saved/remove', id: newId });
        },
      },
    ]);
  };

  const addToComparisonById = (id) => {
    const item = findOpportunity(id);
    if (item) selectForComparison(item);
  };

  const toggleCompare = (item) => (compareIds.includes(item.id) ? deselectComparison(item) : selectForComparison(item));

  // --- TRACKING (D01) ---
  // New checklists come from lib/checklists.js and start with nothing checked.
  const trackOpportunity = (item) => {
    if (activePursuits.some((p) => p.id === item.id)) {
      dispatch({ type: 'pursuit/start', opportunity: item }); // expands the existing checklist
      navigateTo('tracking');
      return;
    }
    dispatch({ type: 'pursuit/start', opportunity: item, checklist: buildChecklist(item) });
    showToast(`Now tracking ${item.title}. Its planning checklist is in Tracking.`, 'success', [
      {
        label: 'Undo',
        onClick: () => {
          const current = userDataRef.current.pursuits.find((p) => p.id === item.id);
          if (current?.steps.some((st) => st.checked)) {
            showToast(
              `Undo is no longer available because you already checked a step for ${item.title}. Use “Stop tracking” in Tracking if you no longer need this checklist.`,
              'info',
              [{ label: 'Open Tracking', onClick: () => navigate('/tracking') }]
            );
            return;
          }
          dispatch({ type: 'pursuit/stop', id: item.id, onlyIfUntouched: true });
          showToast(`Stopped tracking ${item.title}.`, 'info');
        },
      },
      { label: 'Open Tracking', onClick: () => navigate('/tracking') },
    ]);
  };

  // Stop tracking removes only the checklist. Undo restores it with its progress.
  const stopTracking = (pursuit) => {
    const index = activePursuits.findIndex((p) => p.id === pursuit.id);
    dispatch({ type: 'pursuit/stop', id: pursuit.id });
    showToast(`Stopped tracking ${pursuit.title}. Saved items and comparisons were not changed.`, 'info', [
      { label: 'Undo', onClick: () => dispatch({ type: 'pursuit/restore', pursuit, index }) },
    ]);
  };

  const toggleExpand = (pursuitId) => dispatch({ type: 'pursuit/toggleExpand', pursuitId });

  const handleStepToggle = (pursuit, step) => {
    dispatch({ type: 'pursuit/toggleStep', pursuitId: pursuit.id, stepId: step.id });
    const steps = pursuit.steps.map((s) => (s.id === step.id ? { ...s, checked: !s.checked } : s));
    const { done, total, complete } = progressOf({ steps });
    if (!step.checked && complete) {
      showToast(
        `Planning checklist complete for ${pursuit.title}. This records your planning only; it does not mean you applied, were approved, or received money.`
      );
    } else if (!step.checked) {
      const before = unmetPrerequisite(steps, step.id);
      if (before) {
        showToast(`Marked “${step.label.replace(/\.$/, '')}” as done. Heads-up: “${before.label.replace(/\.$/, '')}” usually comes first and is not checked yet.`, 'info');
      } else {
        showToast(`Marked “${step.label.replace(/\.$/, '')}” as done. ${done} of ${total} steps complete.`);
      }
    } else {
      showToast(`Marked “${step.label.replace(/\.$/, '')}” as not done. ${done} of ${total} steps complete.`, 'info');
    }
  };

  const trackingLabelFor = (id) => {
    const pursuit = activePursuits.find((p) => p.id === id);
    if (!pursuit) return null;
    return progressOf(pursuit).complete ? 'Checklist complete' : 'Tracking';
  };

  // --- PROFILE QUESTIONNAIRE ---
  const openProfileEditor = () => {
    setProfileDraft(profile);
    setIsEditingProfile(true);
    if (activeTab !== 'radar' || route.itemId) navigateTo('radar');
  };

  const cancelProfileEdit = () => {
    setProfileDraft(profile);
    setIsEditingProfile(false);
  };

  const saveProfile = () => {
    setIsEditingProfile(false);
    if (profilesEqual(profile, profileDraft)) {
      showToast('No changes to save. Your answers are unchanged.', 'info');
      return;
    }
    dispatch({ type: 'profile/save', profile: profileDraft, at: new Date().toISOString() });
    showToast(`Profile saved. Matches updated: ${matchSummary(profileDraft)}`);
  };

  // Details and Help dialogs: focus trap, Escape, focus return (D03).
  useModalFocus(Boolean(selectedOpportunity), detailsDialogRef, closeDetails);

  // --- LANDING PAGE ---
  if (!sessionId && route.name !== 'create' && route.name !== 'profiles') {
    return (
      <>
        <LandingPage onCreate={() => navigate('/create')} onOpenProfiles={() => navigate('/profiles')} onGuest={startGuest} />
        <Toast toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  // --- PROFILE SCREENS (browser-local demo profiles; no passwords) ---
  if (route.name === 'create') {
    return (
      <>
        <CreateProfileScreen
          existingProfiles={profiles}
          isGuest={isGuest}
          storagePersistent={storagePersistent}
          onCreate={handleCreateProfile}
          onOpenExisting={() => navigate('/profiles')}
          onGuest={startGuest}
          onHome={() => navigate(isGuest ? '/explore' : '/')}
        />
        <Toast toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  if (route.name === 'profiles') {
    return (
      <>
        <ProfilePickerScreen
          profiles={profiles}
          storagePersistent={storagePersistent}
          onOpen={openProfile}
          onDelete={deleteProfile}
          onCreate={() => navigate('/create')}
          onGuest={startGuest}
          onHome={() => navigate(sessionId ? '/explore' : '/')}
        />
        <Toast toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  // --- MAIN WEB APP DASHBOARD ---
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col font-sans relative">
      {/* Top Header & Navigation Bar */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-8 min-w-0">
            <button
              type="button"
              onClick={() => navigateTo('explore')}
              aria-label="Money Radar home (Explore)"
              className="flex items-center gap-2 rounded-lg"
            >
              <img src="/MoneyRadarLogo.png" alt="" className="w-8 h-8 object-contain" />
              <span className="text-lg font-bold tracking-tight md:hidden lg:inline">Money Radar</span>
            </button>

            <nav aria-label="Main" className="hidden md:flex items-center gap-1">
              {TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigateTo(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex items-center gap-2 whitespace-nowrap px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition ${isActive ? 'bg-[#f4f6f0] text-[#4b583f] font-semibold after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:bg-[#4b583f]' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 active:bg-stone-200'}`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHelpTopic(activeTab)}
              aria-label="Help: how this page works"
              className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 px-2.5 py-2 rounded-lg"
            >
              <HelpIcon className="w-5 h-5 lg:w-4 lg:h-4" />
              <span className="hidden lg:inline" aria-hidden="true">Help</span>
            </button>
            <ProfileMenu
              name={currentProfileName}
              isGuest={isGuest}
              onEditProfile={openProfileEditor}
              onSwitchProfile={() => navigate('/profiles')}
              onCreateProfile={() => navigate('/create')}
              onSignOut={signOut}
            />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Main"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-stone-200 grid grid-cols-4 pb-[env(safe-area-inset-bottom)]"
      >
        {TABS.map(({ id, shortLabel, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigateTo(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium active:bg-stone-100 ${isActive ? 'text-[#4b583f] font-bold' : 'text-stone-500'}`}
            >
              {isActive && <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#4b583f]" aria-hidden="true" />}
              <span className={`px-3 py-0.5 rounded-full ${isActive ? 'bg-[#f4f6f0]' : ''}`}>
                <Icon className="w-5 h-5" />
              </span>
              {shortLabel}
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-28 md:pt-8 md:pb-12 space-y-6">
        {!storagePersistent && (
          <p role="alert" className="bg-rose-50 border border-rose-200 text-rose-900 text-sm rounded-xl px-4 py-3">
            This browser is blocking storage, so your answers and progress will be lost when you close or refresh this page.
          </p>
        )}

        {showGuide && (
          <WelcomeGuide activeTab={activeTab} onNavigate={navigateTo} onDismiss={dismissGuide} onOpenHelp={() => setHelpTopic(activeTab)} />
        )}

        {/* TAB 1: EXPLORE */}
        {activeTab === 'explore' && (
          <div className="space-y-6">
            <PageHeader
              title="Explore Opportunities"
              description="Scholarships, grants, work programs, tax benefits and loans that are easy to overlook. Each one links to its official source."
              onHelp={() => setHelpTopic('explore')}
            />

            {!profileStarted && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f4f6f0] border border-[#4b583f]/25 rounded-xl px-4 py-3 text-sm text-stone-700">
                <p>
                  <span className="font-semibold text-stone-900">Want to know what fits you?</span> Answer a few optional
                  questions to see a match label on every opportunity.
                </p>
                <button
                  type="button"
                  onClick={openProfileEditor}
                  className="self-start sm:self-auto shrink-0 bg-[#4b583f] hover:bg-[#3d4833] text-white font-medium px-3 py-1.5 rounded-lg"
                >
                  Personalize
                </button>
              </div>
            )}

            {/* Search, categories, filters and sorting */}
            <div className="space-y-4">
              <div className="relative">
                <label htmlFor="explore-search" className="sr-only">Search opportunities</label>
                <SearchIcon className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={exploreSearchRef}
                  id="explore-search"
                  type="search"
                  value={exploreSearch}
                  onChange={(e) => setExploreSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && exploreSearch) {
                      e.preventDefault();
                      setExploreSearch('');
                    }
                  }}
                  placeholder="Search by name, provider or keyword"
                  autoComplete="off"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-stone-300 rounded-xl text-sm text-stone-900 placeholder:text-stone-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#4b583f] focus:border-transparent [&::-webkit-search-cancel-button]:appearance-none"
                />
                {exploreSearch && (
                  <button
                    type="button"
                    onClick={clearExploreSearch}
                    aria-label="Clear search"
                    title="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-stone-100 active:bg-stone-200"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div>
                <div
                  role="group"
                  aria-label="Filter by category"
                  className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto sm:flex-wrap pb-1"
                >
                  {EXPLORE_CATEGORIES.map(({ id, label, description }) => {
                    const isSelected = exploreCategory === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setExploreCategory(id)}
                        aria-pressed={isSelected}
                        title={description}
                        className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium border transition ${isSelected ? 'bg-[#4b583f] border-[#4b583f] text-white' : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100 active:bg-stone-200'}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-stone-600 mt-1.5">{exploreCategoryInfo?.description}</p>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6 bg-white border border-stone-200 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="explore-sort" className="text-sm font-medium text-stone-700 whitespace-nowrap">Sort by</label>
                  <select
                    id="explore-sort"
                    value={exploreSort}
                    onChange={(e) => setExploreSort(e.target.value)}
                    className="min-w-0 flex-1 px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4b583f]"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-stone-700">
                  <input
                    type="checkbox"
                    checked={exploreSavedOnly}
                    onChange={(e) => setExploreSavedOnly(e.target.checked)}
                    className="w-4 h-4 accent-[#4b583f]"
                  />
                  Saved only ({queueIds.length})
                </label>
                <label className={`flex items-center gap-2 text-sm ${profileStarted ? 'text-stone-700' : 'text-stone-500'}`}>
                  <input
                    type="checkbox"
                    checked={exploreHideMismatches && profileStarted}
                    disabled={!profileStarted}
                    onChange={(e) => setExploreHideMismatches(e.target.checked)}
                    aria-describedby={!profileStarted ? "hide-mismatch-help" : undefined}
                    className="w-4 h-4 accent-[#4b583f]"
                  />
                  Hide “Does not match known criteria”
                </label>
              </div>
              {(exploreSort === 'amount' || exploreSort === 'deadline' || !profileStarted) && (
              <p id="hide-mismatch-help" className="text-xs text-stone-500 -mt-2">
                {exploreSort === 'amount'
                  ? 'Amount sorting ranks grants and scholarships only. Loans, tax benefits, earnings and employer benefits are a different kind of money, so they are listed after them. Figures from an earlier year are labeled on the card.'
                  : exploreSort === 'relevance' && !profileStarted
                    ? 'Answer profile questions in My Radar to rank by best match. Until then, results keep their default order.'
                    : exploreSort === 'deadline'
                      ? 'Items without a fixed date (rolling, varies or tax-time) are listed last.'
                      : 'Match filtering becomes available after you answer profile questions.'}
              </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-stone-600" aria-live="polite">
                  Showing {filteredOpportunities.length} of {opportunitiesList.length} opportunities
                  <span className="text-stone-500"> · {compareIds.length} of {MAX_COMPARE} selected for comparison</span>
                </p>
                {hasExploreFilters && (
                  <button
                    type="button"
                    onClick={resetExploreFilters}
                    className="text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-2 py-1 rounded-md"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {filteredOpportunities.length === 0 && (
              <div className="bg-white p-6 rounded-2xl border border-dashed border-stone-300 text-center space-y-3">
                <p className="text-sm text-stone-700 font-medium">
                  No opportunities match
                  {searchTerm ? <> “{exploreSearch.trim()}”</> : null}
                  {exploreCategory !== 'ALL' ? <> in {exploreCategoryInfo?.label}</> : null}
                  {exploreSavedOnly ? <> among your saved items</> : null}.
                </p>
                <p className="text-sm text-stone-600">
                  {exploreSavedOnly && queueIds.length === 0
                    ? 'You have not saved anything yet. Turn off “Saved only” to see everything.'
                    : 'Try a different search term, choose another category, or clear the filters.'}
                </p>
                <button
                  type="button"
                  onClick={resetExploreFilters}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg"
                >
                  Clear search and filters
                </button>
              </div>
            )}

            <h2 className="sr-only">Results</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredOpportunities.map((item) => (
                <OpportunityCard
                  key={item.id}
                  item={item}
                  match={matchById[item.id]}
                  showMatch={profileStarted}
                  isSaved={queueIds.includes(item.id)}
                  isCompared={compareIds.includes(item.id)}
                  trackingLabel={trackingLabelFor(item.id)}
                  onView={openDetails}
                  onToggleSave={toggleSave}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: MY RADAR */}
        {activeTab === 'radar' && (
          <div className="space-y-6">
            <PageHeader
              title="My Radar"
              description="Opportunities compared with the profile answers you choose to share. Results are preliminary; each provider makes the final eligibility decision."
              onHelp={() => setHelpTopic('radar')}
            />

            {/* Profile overview, edited in place */}
            <section
              ref={profileEditorRef}
              tabIndex={-1}
              aria-labelledby="profile-heading"
              className={`scroll-mt-24 p-5 sm:p-6 rounded-2xl border shadow-sm space-y-4 outline-none focus-visible:ring-2 focus-visible:ring-[#4b583f]/40 ${isEditingProfile ? 'bg-[#f4f6f0] border-[#4b583f]/40' : 'bg-white border-stone-200'}`}
            >
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                <div>
                  <h2 id="profile-heading" className="font-bold text-stone-900 text-lg">
                    {isEditingProfile ? 'Edit your answers' : 'Your profile'}
                  </h2>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {completeness.answered} of {completeness.total} questions answered
                    {isEditingProfile && ' · Skip any question. Unanswered questions are never guessed.'}
                  </p>
                </div>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={openProfileEditor}
                    aria-controls="profile-heading"
                    className="self-start bg-[#4b583f] hover:bg-[#3d4833] active:bg-[#323b2a] text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                  >
                    {profileStarted ? 'Edit answers' : 'Answer questions'}
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <>
                  <ProfileForm value={profileDraft} onChange={setProfileDraft} idPrefix="edit" />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={saveProfile}
                      className="bg-[#4b583f] hover:bg-[#3d4833] active:bg-[#323b2a] text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
                    >
                      Save answers
                    </button>
                    <button
                      type="button"
                      onClick={cancelProfileEdit}
                      className="text-sm font-medium text-stone-700 hover:bg-white/70 active:bg-white px-4 py-2.5 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
                  {applicableFields(profile).map((field) => (
                    <div key={field.key}>
                      <dt className="text-stone-500 text-xs">{field.shortLabel}</dt>
                      <dd className={profile[field.key] == null ? 'text-stone-500 italic' : 'text-stone-800 font-medium'}>
                        {optionLabel(field.key, profile[field.key])}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>

            {/* Recommendations */}
            <section className="space-y-4" aria-labelledby="recommendations-heading">
              <div>
                <h2 id="recommendations-heading" className="font-bold text-stone-900 text-lg">
                  Recommended for you {profileStarted && `(${recommendations.length})`}
                </h2>
                {profileStarted && (
                  <p className="text-xs text-stone-500 mt-0.5" aria-live="polite">
                    Matches update automatically when you save your answers.
                    {formatUpdated(userData.profileUpdatedAt) && ` Last updated ${formatUpdated(userData.profileUpdatedAt)}.`}
                  </p>
                )}
                {profileStarted && (
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Results by match level">
                    {STATUS_ORDER.map((status) => (
                      <li
                        key={status}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-200 rounded-full px-2.5 py-1"
                      >
                        <span className="font-bold text-stone-900">{statusCounts[status]}</span> {MATCH_STATUS[status].label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <details className="bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-700">
                <summary className="font-semibold text-[#4b583f] cursor-pointer">How matching works</summary>
                <div className="mt-3 space-y-2">
                  <p>
                    Each opportunity lists requirements. Money Radar checks the ones your answers can confirm, such as where
                    you live or whether you are enrolled. Missing answers, &quot;Prefer not to say&quot; and &quot;Not
                    sure&quot; are treated as unknown, never guessed. Some requirements, such as your employer or field of
                    study, can only be confirmed by the provider.
                  </p>
                  <ul className="space-y-1">
                    {Object.entries(MATCH_STATUS).map(([status, info]) => (
                      <li key={status}>
                        <span className="font-semibold text-stone-900">{info.label}:</span> {info.description}
                      </li>
                    ))}
                  </ul>
                  <p>Results are ranked by match level, then by whether they fit your main goal. No percentages are invented.</p>
                </div>
              </details>

              {!profileStarted ? (
                <div className="bg-white p-6 rounded-2xl border border-dashed border-stone-300 text-center space-y-3">
                  <p className="text-sm text-stone-800 font-medium">Answer a few questions to see which opportunities fit you.</p>
                  <p className="text-sm text-stone-600">
                    Every question is optional. Until you answer, nothing is recommended, so you can still browse all{' '}
                    {opportunitiesList.length} opportunities in Explore.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {!isEditingProfile && (
                      <button
                        type="button"
                        onClick={openProfileEditor}
                        className="bg-[#4b583f] hover:bg-[#3d4833] text-white text-sm font-medium px-4 py-2 rounded-lg"
                      >
                        Answer questions
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={browseAllInExplore}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg"
                    >
                      Browse Explore
                      <ArrowRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : recommendations.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl border border-dashed border-stone-300 text-center space-y-3">
                  <p className="text-sm text-stone-700 font-medium">No opportunities match your current answers yet.</p>
                  <p className="text-sm text-stone-600">
                    Answer more questions, review your answers, or browse everything in Explore.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {!isEditingProfile && (
                      <button
                        type="button"
                        onClick={openProfileEditor}
                        className="text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg"
                      >
                        Edit answers
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={browseAllInExplore}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg"
                    >
                      Browse Explore
                      <ArrowRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {recommendations.map((item) => (
                    <OpportunityCard
                      key={item.id}
                      item={item}
                      match={item.match}
                      showMatch
                      reasons={[...item.match.checks.filter((c) => c.state === 'met').map((c) => c.label), item.match.goalNote].filter(Boolean)}
                      isSaved={queueIds.includes(item.id)}
                      isCompared={compareIds.includes(item.id)}
                      trackingLabel={trackingLabelFor(item.id)}
                      onView={openDetails}
                      onToggleSave={toggleSave}
                      onToggleCompare={toggleCompare}
                    />
                  ))}
                </div>
              )}

              {profileStarted && (statusCounts['needs-info'] > 0 || statusCounts.mismatch > 0) && (
                <p className="text-sm text-stone-600">
                  Not listed: {statusCounts['needs-info']} need more information and {statusCounts.mismatch} do not match your
                  known answers.{' '}
                  <button type="button" onClick={browseAllInExplore} className="font-semibold text-[#4b583f] hover:underline">
                    See all opportunities in Explore
                  </button>
                </p>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: COMPARE & PLAN */}
        {activeTab === 'compare' && (
          <div className="space-y-8">
            <PageHeader
              title="Compare & Plan"
              description="Your saved opportunities, and the ones you selected to compare. Track one to get a planning checklist."
              onHelp={() => setHelpTopic('compare')}
            />

            {/* Selected for comparison: side-by-side table (C01/C02) */}
            <section className="space-y-4" aria-labelledby="compare-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="compare-heading" className="font-bold text-stone-900 text-lg">
                  Selected for comparison <span className="text-stone-500 font-medium">({comparedOpportunities.length} of {MAX_COMPARE})</span>
                </h2>
                <p className="text-xs text-stone-500">Compare up to {MAX_COMPARE} at a time. Removing one keeps it in Saved.</p>
              </div>
              {comparedOpportunities.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl border border-dashed border-stone-300 text-center space-y-3">
                  <p className="text-sm font-medium text-stone-800">Nothing selected for comparison yet.</p>
                  <p className="text-sm text-stone-600">
                    Choose up to {MAX_COMPARE} opportunities to see them side by side, with amounts, deadlines and requirements lined up.
                    {queuedOpportunities.length > 0
                      ? ' Pick from your saved opportunities below with “Select for comparison”.'
                      : ' Select “Compare” on any card in Explore or My Radar.'}
                  </p>
                  {queuedOpportunities.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        const picks = queuedOpportunities.slice(0, MAX_COMPARE);
                        picks.forEach((o) => dispatch({ type: 'compare/add', id: o.id }));
                        showToast(`Selected ${picks.length} saved opportunities for comparison.`, 'success', [
                          { label: 'Undo', onClick: () => picks.forEach((o) => dispatch({ type: 'compare/remove', id: o.id })) },
                        ]);
                      }}
                      className="bg-[#4b583f] hover:bg-[#3d4833] text-white text-sm font-medium px-4 py-2 rounded-lg"
                    >
                      Compare my first {Math.min(MAX_COMPARE, queuedOpportunities.length)} saved
                    </button>
                  )}
                  <div>
                    <button
                      type="button"
                      onClick={browseAllInExplore}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg"
                    >
                      Browse Explore
                      <ArrowRightIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {comparedOpportunities.length === 1 && (
                    <p className="text-sm text-stone-700 bg-[#f4f6f0] border border-[#4b583f]/25 rounded-xl px-4 py-3">
                      Add at least one more opportunity to compare side by side. Use “Add an opportunity” in the table, or
                      “Select for comparison” on a saved item below.
                    </p>
                  )}
                  <CompareTable
                    items={comparedOpportunities}
                    matchById={matchById}
                    profileStarted={profileStarted}
                    maxCompare={MAX_COMPARE}
                    candidates={[
                      ...queuedOpportunities.filter((o) => !compareIds.includes(o.id)).map((o) => ({ id: o.id, title: o.title, saved: true })),
                      ...OPPORTUNITIES.filter((o) => !queueIds.includes(o.id)).map((o) => ({ id: o.id, title: o.title, saved: false })),
                    ]}
                    trackingById={Object.fromEntries(
                      activePursuits.map((p) => {
                        const done = p.steps.filter((st) => st.checked).length;
                        return [p.id, { done, total: p.steps.length, complete: done === p.steps.length }];
                      })
                    )}
                    onView={openDetails}
                    onRemove={deselectComparison}
                    onReplace={replaceInComparison}
                    onAdd={addToComparisonById}
                    onTrack={trackOpportunity}
                  />
                </>
              )}
            </section>

            {/* Saved */}
            <section className="space-y-4" aria-labelledby="saved-heading">
              <h2 id="saved-heading" className="font-bold text-stone-900 text-lg">
                Saved <span className="text-stone-500 font-medium">({queuedOpportunities.length})</span>
              </h2>
              {queuedOpportunities.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl border border-dashed border-stone-300 text-center space-y-3">
                  <p className="text-sm text-stone-600">Nothing saved yet. Select “Save” on any opportunity in Explore or My Radar.</p>
                  <button
                    type="button"
                    onClick={browseAllInExplore}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b583f] hover:bg-[#f4f6f0] px-3 py-2 rounded-lg"
                  >
                    Browse Explore
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {queuedOpportunities.map((item) => {
                    const isCompared = compareIds.includes(item.id);
                    return (
                      <li key={item.id} className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3">
                        <div className="min-w-0 space-y-1">
                          <button type="button" onClick={() => openDetails(item)} className="font-bold text-stone-900 text-left hover:underline">
                            {item.title}
                          </button>
                          <p className="text-xs text-stone-600">
                            {formatAmount(item.amount)} · {deadlineInfo(item.deadline).label}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-stone-600">
                              {isCompared ? 'Saved · Selected for comparison' : 'Saved'}
                            </span>
                            {profileStarted && <MatchBadge match={matchById[item.id]} />}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleCompare(item)}
                            aria-pressed={isCompared}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition ${isCompared ? 'bg-[#f4f6f0] border-[#4b583f]/40 text-[#4b583f] hover:bg-[#e9eee2]' : 'border-stone-300 text-stone-700 hover:bg-stone-100 active:bg-stone-200'}`}
                          >
                            {isCompared ? <CheckIcon className="w-4 h-4" /> : <PlusIcon className="w-4 h-4" />}
                            {isCompared ? 'Selected for comparison' : 'Select for comparison'}
                          </button>
                          <button
                            type="button"
                            onClick={() => trackOpportunity(item)}
                            className="border border-[#4b583f] text-[#4b583f] hover:bg-[#4b583f] hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                          >
                            {activePursuits.some((p) => p.id === item.id) ? 'Open in Tracking' : 'Track'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSaved(item)}
                            aria-label={`Remove ${item.title} from Saved`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800 hover:bg-stone-100 px-2.5 py-2 rounded-lg"
                          >
                            <CloseIcon className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}

        {/* TAB 4: TRACKING */}
        {activeTab === 'tracking' && (
          <div className="space-y-8">
            <PageHeader
              title="Tracking"
              description="Your planning workspace. Each tracked opportunity has its own checklist; applications are submitted on the provider’s site."
              onHelp={() => setHelpTopic('tracking')}
            />

            {activePursuits.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-stone-300 text-center space-y-3">
                <p className="text-base font-semibold text-stone-900">You are not tracking anything yet.</p>
                <p className="text-sm text-stone-600 max-w-lg mx-auto">
                  When you have chosen an opportunity, select “Track this opportunity” in its details or in Compare & Plan. You
                  will get a planning checklist based on the provider’s published steps.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigateTo('compare')}
                    className="bg-[#4b583f] hover:bg-[#3d4833] text-white text-sm font-semibold px-4 py-2.5 rounded-lg"
                  >
                    Go to Compare & Plan
                  </button>
                  <button
                    type="button"
                    onClick={browseAllInExplore}
                    className="border border-stone-300 hover:bg-stone-100 text-stone-800 text-sm font-semibold px-4 py-2.5 rounded-lg"
                  >
                    Browse Explore
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-stone-600" aria-live="polite">
                  {inProgressPursuits.length} in progress · {completedPursuits.length} planning{' '}
                  {completedPursuits.length === 1 ? 'checklist' : 'checklists'} complete
                </p>
                {inProgressPursuits.length > 0 && (
                <section className="space-y-4" aria-labelledby="in-progress-heading">
                  <h2 id="in-progress-heading" className="font-bold text-stone-900 text-lg">
                    In progress <span className="text-stone-500 font-medium">({inProgressPursuits.length})</span>
                  </h2>
                  {inProgressPursuits.map((pursuit) => (
                      <PursuitCard
                        key={pursuit.id}
                        pursuit={pursuit}
                        opportunity={findOpportunity(pursuit.id)}
                        onToggleStep={handleStepToggle}
                        onToggleExpand={toggleExpand}
                        onStop={stopTracking}
                        onView={openDetails}
                      />
                    ))}
                </section>
                )}
                {completedPursuits.length > 0 && (
                  <section className="space-y-4 pt-2" aria-labelledby="complete-heading">
                    <h2 id="complete-heading" className="font-bold text-stone-900 text-lg">
                      Planning checklist complete <span className="text-stone-500 font-medium">({completedPursuits.length})</span>
                    </h2>
                    {completedPursuits.map((pursuit) => (
                      <PursuitCard
                        key={pursuit.id}
                        pursuit={pursuit}
                        opportunity={findOpportunity(pursuit.id)}
                        onToggleStep={handleStepToggle}
                        onToggleExpand={toggleExpand}
                        onStop={stopTracking}
                        onView={openDetails}
                      />
                    ))}
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* OPPORTUNITY DETAILS DIALOG */}
      {selectedOpportunity && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDetails();
          }}
        >
          <div
            ref={detailsDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="opportunity-modal-title"
            className="bg-white max-w-2xl w-full max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl p-6 shadow-2xl border border-stone-200"
          >
            <OpportunityDetails
              item={selectedOpportunity}
              match={matchById[selectedOpportunity.id]}
              profileStarted={profileStarted}
              isSaved={queueIds.includes(selectedOpportunity.id)}
              isCompared={compareIds.includes(selectedOpportunity.id)}
              isTracked={activePursuits.some((p) => p.id === selectedOpportunity.id)}
              closeRef={modalCloseRef}
              backLabel={`Back to ${TAB_LABELS[activeTab]}`}
              onClose={closeDetails}
              onToggleSave={toggleSave}
              onToggleCompare={toggleCompare}
              onTrack={trackOpportunity}
              onAnswerQuestions={openProfileEditor}
            />
          </div>
        </div>
      )}

      {helpTopic && <HelpDialog initialTopic={helpTopic} onClose={() => setHelpTopic(null)} />}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}