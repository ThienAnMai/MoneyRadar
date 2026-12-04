import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, InfoIcon, UserIcon } from './icons.jsx';

// Profile menu (D02). A disclosure button with a small panel of actions.
// Escape closes it and returns focus to the button; clicking outside closes it.
export default function ProfileMenu({ name, isGuest, onEditProfile, onSwitchProfile, onCreateProfile, onSignOut }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.querySelector('button')?.focus();
    const onPointerDown = (e) => {
      if (!panelRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const run = (action) => () => {
    setOpen(false);
    action();
  };

  const itemClass = 'w-full text-left px-3 py-2.5 rounded-lg text-sm text-stone-800 hover:bg-stone-100 focus-visible:bg-stone-100';

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="profile-menu"
        className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-stone-100 border border-transparent hover:border-stone-200"
      >
        <span className="w-8 h-8 rounded-full bg-[#f4f6f0] border border-[#4b583f]/30 flex items-center justify-center text-[#3d4833]">
          {isGuest ? <UserIcon className="w-4 h-4" /> : <span aria-hidden="true" className="text-sm font-bold">{name.slice(0, 1).toUpperCase()}</span>}
        </span>
        <span className="sr-only">Profile menu for {name}</span>
        <span aria-hidden="true" className="hidden lg:block max-w-[9rem] truncate text-sm font-medium text-stone-700">{name}</span>
        <ChevronDownIcon className={`w-4 h-4 text-stone-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          ref={panelRef}
          id="profile-menu"
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] bg-white border border-stone-200 rounded-2xl shadow-xl p-2 z-50"
        >
          <div className="px-3 pt-2 pb-3 border-b border-stone-100 mb-1">
            <p className="text-xs text-stone-500">{isGuest ? 'Browsing as' : 'Signed in to demo profile'}</p>
            <p className="font-semibold text-stone-900 truncate">{name}</p>
            <p className="mt-2 flex gap-1.5 text-xs text-stone-500 leading-snug">
              <InfoIcon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {isGuest
                ? 'Guest progress stays in this browser until you exit guest mode.'
                : 'Saved only in this browser. No account, email or password.'}
            </p>
          </div>
          <button type="button" className={itemClass} onClick={run(onEditProfile)}>
            Edit profile answers
          </button>
          {isGuest && (
            <button type="button" className={`${itemClass} font-semibold text-[#3d4833]`} onClick={run(onCreateProfile)}>
              Create a profile to keep progress
            </button>
          )}
          <button type="button" className={itemClass} onClick={run(onSwitchProfile)}>
            Switch profile
          </button>
          <button type="button" className={itemClass} onClick={run(onSignOut)}>
            {isGuest ? 'Exit guest mode' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  );
}
