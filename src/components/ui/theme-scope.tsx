'use client';

import { createContext, useContext, type ReactNode } from 'react';

export type ThemeScopeValue = 'light' | 'dark';

const ThemeScopeContext = createContext<ThemeScopeValue | undefined>(undefined);

/**
 * Makes the nearest section theme available to portalled UI. Dialogs, popovers, selects and
 * tooltips render into <body>, outside the section's data-theme. React context still reaches
 * them, so their content elements re-apply the theme with `data-theme={useThemeScope()}`.
 */
export function ThemeScope({ theme, children }: { theme: ThemeScopeValue; children: ReactNode }) {
  return <ThemeScopeContext.Provider value={theme}>{children}</ThemeScopeContext.Provider>;
}

/** The enclosing <Section> theme, or undefined (the page default, dark) outside one. */
export function useThemeScope(): ThemeScopeValue | undefined {
  return useContext(ThemeScopeContext);
}
