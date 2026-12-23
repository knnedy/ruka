'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

// next-themes' anti-flash script runs from the server HTML; in the browser React would warn about
// rendering a script, so it gets an inert type there (the element suppresses hydration warnings).
const scriptProps = typeof window === 'undefined' ? undefined : ({ type: 'application/json' } as const)

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider scriptProps={scriptProps} {...props}>{children}</NextThemesProvider>
}
