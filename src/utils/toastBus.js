const listeners = new Set();

export function registerToastListener(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emitToast(message, type = 'info', duration = 2400) {
  listeners.forEach((fn) => {
    try {
      fn({ message, type, duration });
    } catch {
      // noop
    }
  });
}
