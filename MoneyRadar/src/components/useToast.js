import { useCallback, useEffect, useRef, useState } from 'react';

const TOAST_DURATION_MS = 4000;
const ACTION_TOAST_DURATION_MS = 8000;

// Holds a single short-lived confirmation message. Call showToast only after
// the corresponding state change has been applied, so the message is truthful.
export function useToast() {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismissToast = useCallback(() => {
    clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  // actions: optional [{ label, onClick }], e.g. Undo. Toasts with actions
  // stay longer so there is time to use them.
  const showToast = useCallback((message, tone = 'success', actions = []) => {
    clearTimeout(timerRef.current);
    setToast({ id: Date.now(), message, tone, actions });
    timerRef.current = setTimeout(() => setToast(null), actions.length ? ACTION_TOAST_DURATION_MS : TOAST_DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { toast, showToast, dismissToast };
}
