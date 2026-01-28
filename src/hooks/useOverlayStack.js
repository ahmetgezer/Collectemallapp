import { useCallback, useEffect, useRef, useState } from 'react';

export function useOverlayStack() {
  const [overlayStack, setOverlayStack] = useState([]); // [{ id: string, params?: any }]
  const overlayStackRef = useRef([]);

  useEffect(() => {
    overlayStackRef.current = overlayStack;
  }, [overlayStack]);

  const pushOverlay = useCallback((id, params = null) => {
    setOverlayStack((state) => [...(state || []), { id, params }]);
  }, []);

  const popOverlay = useCallback(() => {
    setOverlayStack((state) => (state && state.length ? state.slice(0, -1) : []));
  }, []);

  const closeAllOverlays = useCallback(() => {
    setOverlayStack([]);
  }, []);

  return { overlayStack, overlayStackRef, pushOverlay, popOverlay, closeAllOverlays };
}

export default useOverlayStack;
