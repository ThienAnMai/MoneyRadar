import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Accessible modal behavior: moves focus into the dialog (to the element with
// data-autofocus, or the first focusable one), keeps Tab and Shift+Tab inside
// it, closes on Escape, locks page scroll, and returns focus to the element
// that opened it.
export function useModalFocus(active, containerRef, onClose) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!active) return undefined;
    const container = containerRef.current;
    const returnTo = document.activeElement;
    const focusables = () => [...(container?.querySelectorAll(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null);
    (container?.querySelector('[data-autofocus]') ?? focusables()[0] ?? container)?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !container) return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (returnTo && document.contains(returnTo)) returnTo.focus?.();
    };
  }, [active, containerRef]);
}
