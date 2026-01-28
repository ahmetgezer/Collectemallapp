import { useEffect, useState } from 'react';
import { storage } from '../utils/storage';
import { dark, geekDark, geekLight, light } from './themes';

export function useTheme() {
  const [pref, setPref] = useState(null); // "light" | "dark" | "geek" | null

  useEffect(() => {
    (async () => {
      try {
        setPref(await storage.get('ui.theme', null));
      } catch {
        // no-op
      }
    })();
  }, []);

  // Theme resolution:
  // - `null` defaults to light.
  // - Explicit prefs are fully independent.
  const theme =
    pref === 'light'
      ? light
      : pref === 'dark'
        ? dark
        : pref === 'geek'
          ? geekDark
          : pref === 'geekLight'
            ? geekLight
            : light;

  const setThemePref = async (value) => {
    setPref(value);
    try {
      await storage.set('ui.theme', value);
    } catch {
      // no-op
    }
  };

  return { theme, pref, setThemePref };
}
