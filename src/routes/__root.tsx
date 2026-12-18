/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import appCss from '@/styles/app.css?url'
import sansFont from '@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff2?url'
import pixelFont from '@fontsource/departure-mono/files/departure-mono-latin-400-normal.woff2?url'
import { Header } from '@/components/site/header'
import { themeScript } from '@/components/site/theme-toggle'
import { REPO_URL, searchEntries } from '@/lib/site'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Blade Instruments AI' },
      { name: 'description', content: 'Skills for coding agents from Blade Instruments, installable into any project with one command.' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/brand/bi-plate-ink.svg', type: 'image/svg+xml' },
      { rel: 'preload', href: sansFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: pixelFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
    ],
    scripts: [{ children: themeScript }],
  }),
  shellComponent: RootDocument,
  component: () => (
    <>
      <Header label="AI" repoUrl={REPO_URL} search={searchEntries} searchPlaceholder="tdd, grilling, agents…" />
      <Outlet />
    </>
  ),
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main className="mx-auto flex max-w-column flex-col items-start gap-4 px-4 py-24 md:px-6">
      <span className="font-pixel text-pixel-label text-graphite">404</span>
      <h1 className="text-display">Nothing here</h1>
      <p className="text-graphite">This page doesn’t exist. The skill may have been renamed.</p>
      <Link to="/" className="text-indigo underline underline-offset-4">
        Back to the catalog
      </Link>
    </main>
  )
}
