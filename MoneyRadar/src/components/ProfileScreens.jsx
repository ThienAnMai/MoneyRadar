import { useRef, useState } from 'react';
import ProfileForm from './ProfileForm.jsx';
import { InfoIcon } from './icons.jsx';
import { NAME_MAX_LENGTH, emptyProfile, validateProfileName } from '../lib/profile.js';

// Local demo profiles replace the old sign-in/sign-up forms, which accepted
// blank input and never checked anything. There is no backend, so no
// password or email is collected and no real account is created.

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="flex justify-center items-center gap-2 mb-4">
          <img src="/MoneyRadarLogo.png" alt="" className="w-8 h-8 object-contain" />
          <span className="text-xl font-bold tracking-tight">Money Radar</span>
        </div>
        <h1 className="text-center text-3xl font-extrabold text-stone-900">{title}</h1>
        <p className="mt-2 text-center text-sm text-stone-600">{subtitle}</p>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-5 shadow-xl rounded-2xl border border-stone-200 sm:px-10 space-y-6">{children}</div>
      </div>
    </div>
  );
}

export function DemoNotice({ storagePersistent }) {
  return (
    <div className="flex gap-3 bg-[#f4f6f0] border border-[#4b583f]/25 rounded-xl p-4 text-sm text-stone-700">
      <InfoIcon className="w-5 h-5 shrink-0 text-[#4b583f]" />
      <div className="space-y-1">
        <p className="font-semibold text-stone-900">Demo profiles are saved only in this browser</p>
        <p>
          No password, email or online account is created. Anyone using this browser can open these profiles, so do not
          enter sensitive information.
        </p>
        {!storagePersistent && (
          <p className="font-semibold text-rose-800">
            This browser is blocking storage, so your profile will be lost when you close or refresh the page.
          </p>
        )}
      </div>
    </div>
  );
}

export function CreateProfileScreen({ existingProfiles, isGuest, onCreate, onOpenExisting, onGuest, onHome, storagePersistent }) {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState(null);
  const [profile, setProfile] = useState(emptyProfile);
  const [keepGuestProgress, setKeepGuestProgress] = useState(true);
  const nameRef = useRef(null);

  const submit = (e) => {
    e.preventDefault();
    const error = validateProfileName(name, existingProfiles);
    setNameError(error);
    if (error) {
      nameRef.current?.focus();
      return;
    }
    onCreate({ name, profile, keepGuestProgress: isGuest && keepGuestProgress });
  };

  return (
    <AuthShell title="Create a profile" subtitle="Save opportunities, compare them, and track your next steps.">
      <DemoNotice storagePersistent={storagePersistent} />
      <form noValidate onSubmit={submit} className="space-y-6">
        <div>
          <label htmlFor="profile-name" className="block text-sm font-semibold text-stone-800 mb-1">
            Profile name <span className="text-rose-700">(required)</span>
          </label>
          <input
            ref={nameRef}
            id="profile-name"
            type="text"
            value={name}
            maxLength={NAME_MAX_LENGTH + 10}
            autoComplete="nickname"
            aria-invalid={nameError ? 'true' : 'false'}
            aria-describedby={nameError ? 'profile-name-error profile-name-help' : 'profile-name-help'}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError(validateProfileName(e.target.value, existingProfiles));
            }}
            placeholder="For example, Alex"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4b583f] ${nameError ? 'border-rose-600' : 'border-stone-300'}`}
          />
          <p id="profile-name-help" className="text-xs text-stone-500 mt-1">
            A first name or nickname is enough. It is only used to tell profiles apart in this browser.
          </p>
          {nameError && (
            <p id="profile-name-error" role="alert" className="text-sm font-medium text-rose-700 mt-1">
              {nameError}
            </p>
          )}
        </div>

        <details className="group rounded-xl border border-stone-200 bg-stone-50 open:bg-white">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-[#3d4833] flex items-center justify-between gap-2">
            <span>Personalize now (optional, about 1 minute)</span>
            <span aria-hidden="true" className="text-stone-500 transition-transform group-open:rotate-180">▾</span>
          </summary>
          <fieldset className="space-y-3 px-4 pb-4">
            <legend className="sr-only">Optional profile questions</legend>
            <p className="text-sm text-stone-600">
              My Radar compares these answers with each opportunity&apos;s listed requirements. Skip any question; unanswered
              questions are never guessed, and you can answer or change them later in My Radar.
            </p>
            <ProfileForm value={profile} onChange={setProfile} idPrefix="create" />
          </fieldset>
        </details>

        {isGuest && (
          <label className="flex items-start gap-3 text-sm text-stone-700">
            <input
              type="checkbox"
              checked={keepGuestProgress}
              onChange={(e) => setKeepGuestProgress(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#4b583f]"
            />
            Move my guest saved items and progress into this profile
          </label>
        )}

        <button type="submit" className="w-full bg-[#4b583f] hover:bg-[#3d4833] active:bg-[#323b2a] text-white font-medium py-2.5 rounded-lg transition">
          Create profile
        </button>
      </form>

      <div className="text-center space-y-2 text-sm text-stone-600">
        {existingProfiles.length > 0 && (
          <p>
            Already have a profile in this browser?{' '}
            <button type="button" onClick={onOpenExisting} className="text-[#4b583f] font-semibold hover:underline">
              Open it
            </button>
          </p>
        )}
        {!isGuest && (
          <p>
            Just looking?{' '}
            <button type="button" onClick={onGuest} className="text-[#4b583f] font-semibold hover:underline">
              Browse as a guest
            </button>
          </p>
        )}
        <button type="button" onClick={onHome} className="text-xs text-stone-500 hover:underline">
          ← Back to home
        </button>
      </div>
    </AuthShell>
  );
}

const formatCreated = (iso) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export function ProfilePickerScreen({ profiles, onOpen, onDelete, onCreate, onGuest, onHome, storagePersistent }) {
  const [confirmId, setConfirmId] = useState(null);

  return (
    <AuthShell title="Open your profile" subtitle="Choose a profile saved in this browser.">
      <DemoNotice storagePersistent={storagePersistent} />

      {profiles.length === 0 ? (
        <div className="text-center border border-dashed border-stone-300 rounded-xl p-6 space-y-2">
          <p className="text-sm font-medium text-stone-800">No profiles are saved in this browser yet.</p>
          <p className="text-sm text-stone-600">Profiles created on another device or browser are not available here.</p>
        </div>
      ) : (
        <ul className="space-y-3" aria-label="Saved profiles">
          {profiles.map((p) => {
            const created = formatCreated(p.createdAt);
            const confirming = confirmId === p.id;
            return (
              <li key={p.id} className="border border-stone-200 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900 break-words">{p.name}</p>
                    {created && <p className="text-xs text-stone-500">Created {created}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpen(p.id)}
                      className="bg-[#4b583f] hover:bg-[#3d4833] text-white text-sm font-medium px-4 py-2 rounded-lg"
                    >
                      Open<span className="sr-only"> {p.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(confirming ? null : p.id)}
                      aria-expanded={confirming}
                      className="text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 px-3 py-2 rounded-lg"
                    >
                      Delete<span className="sr-only"> {p.name}</span>
                    </button>
                  </div>
                </div>
                {confirming && (
                  <div role="alert" className="mt-3 bg-rose-50 border border-rose-200 rounded-lg p-3 text-sm text-rose-900 space-y-2">
                    <p>Delete {p.name}? This removes its answers, saved items and progress from this browser. This cannot be undone.</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmId(null);
                          onDelete(p.id);
                        }}
                        className="bg-rose-700 hover:bg-rose-800 text-white font-medium px-3 py-1.5 rounded-md"
                      >
                        Delete profile
                      </button>
                      <button type="button" onClick={() => setConfirmId(null)} className="font-medium px-3 py-1.5 rounded-md hover:bg-rose-100">
                        Keep it
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button type="button" onClick={onCreate} className="flex-1 border border-[#4b583f] text-[#4b583f] hover:bg-[#f4f6f0] font-medium py-2.5 rounded-lg">
          Create a new profile
        </button>
        <button type="button" onClick={onGuest} className="flex-1 border border-stone-300 text-stone-700 hover:bg-stone-50 font-medium py-2.5 rounded-lg">
          Browse as a guest
        </button>
      </div>
      <div className="text-center">
        <button type="button" onClick={onHome} className="text-xs text-stone-500 hover:underline">
          ← Back to home
        </button>
      </div>
    </AuthShell>
  );
}
