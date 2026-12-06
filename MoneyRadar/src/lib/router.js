// Minimal hash router. Hash URLs (#/explore, #/radar/texas-grant ...) work on
// any static host, including Vercel, without server rewrite rules, and give
// the browser Back/Forward buttons, refresh and direct links real meaning.

import { useCallback, useEffect, useState } from 'react';

export const APP_TABS = ['explore', 'radar', 'compare', 'tracking'];

// '#/explore/texas-grant' -> { name: 'app', tab: 'explore', itemId: 'texas-grant' }
export function parseHash(hash) {
  const path = (hash ?? '').replace(/^#/, '').replace(/^\/+|\/+$/g, '');
  if (path === '') return { name: 'landing' };
  const [first, second, ...rest] = path.split('/').map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  if (rest.length === 0 && second === undefined && (first === 'create' || first === 'profiles')) return { name: first };
  if (APP_TABS.includes(first) && rest.length === 0) return { name: 'app', tab: first, itemId: second ?? null };
  return { name: 'unknown' };
}

export function formatPath({ name, tab, itemId }) {
  if (name === 'landing') return '/';
  if (name === 'create' || name === 'profiles') return `/${name}`;
  return itemId ? `/${tab}/${encodeURIComponent(itemId)}` : `/${tab}`;
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);

  // replace: true swaps the current history entry instead of adding one.
  const navigate = useCallback((path, { replace = false } = {}) => {
    const hash = `#${path}`;
    if (window.location.hash === hash) return;
    if (replace) {
      window.history.replaceState(window.history.state, '', hash);
      setRoute(parseHash(hash));
    } else {
      window.location.hash = path; // Fires hashchange, which updates the route.
    }
  }, []);

  return { route, navigate };
}
