/**
 * hooks/useTheme.js
 * ------------------
 * Dark is the default (the dashboard is designed dark-first, per spec),
 * but light mode is fully supported via the [data-theme] attribute +
 * CSS variable overrides in theme.css. No localStorage per artifact
 * constraints -- state resets each session, which is fine for a demo app.
 */

import { useState, useEffect, useCallback } from 'react';

export default function useTheme() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
