'use client';

import { lazy, type ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';

// Loaded on its own, so the search engine is not part of every page's first script.
const SearchDialog = lazy(() => import('./search'));

export function Provider({ children }: { children: ReactNode }) {
  return (
    // The theme toggle writes the Spartan color scheme attribute, so every --sp-color-* token follows it.
    <RootProvider search={{ SearchDialog }} theme={{ attribute: 'data-sp-mode-color-scheme', defaultTheme: 'system', value: { light: 'Light', dark: 'Dark' } }}>
      {children}
    </RootProvider>
  );
}
