import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_MODAL_VIEWS = [
  'settings',
  'dedupe',
  'export_import',
  'import_text',
  'import_text_csv',
  'text_view',
  'reminders',
  'inventory',
  'comicGlossary',
  'cardGlossary',
  'mangaGlossary',
  'figureGlossary',
  'modelcarGlossary',
  'release_calendar',
  'wishlist',
];

export function useRootNavigation({
  viewRef,
  setView,
  overlayStackRef,
  popOverlay,
  menuOpenRef,
  closeMenu,
}) {
  const [viewStack, setViewStack] = useState([]); // previous views
  const viewStackRef = useRef([]);

  useEffect(() => {
    viewStackRef.current = viewStack;
  }, [viewStack]);

  const modalViews = useMemo(() => new Set(DEFAULT_MODAL_VIEWS), []);

  const navSetView = useCallback(
    (nextView, options = {}) => {
      const current = viewRef.current;
      if (!nextView || current === nextView) return;

      if (modalViews.has(nextView) && !options?.replace) {
        setViewStack((state) => {
          const arr = Array.isArray(state) ? state : [];
          if (!arr.length || arr[arr.length - 1] !== current) return [...arr, current];
          return arr;
        });
      }

      setView(nextView);
    },
    [modalViews, setView, viewRef]
  );

  const navGoBack = useCallback(() => {
    // 1) Overlay stack
    if (overlayStackRef.current && overlayStackRef.current.length) {
      popOverlay();
      return true;
    }

    // 2) Drawer menu
    if (menuOpenRef.current) {
      closeMenu();
      return true;
    }

    // 3) Modal views
    const current = viewRef.current;
    const stack = viewStackRef.current || [];
    if (modalViews.has(current) && stack.length) {
      const prev = stack[stack.length - 1];
      setViewStack(stack.slice(0, -1));
      setView(prev);
      return true;
    }

    return false;
  }, [closeMenu, menuOpenRef, modalViews, overlayStackRef, popOverlay, setView, viewRef]);

  return { navSetView, navGoBack };
}

export default useRootNavigation;
