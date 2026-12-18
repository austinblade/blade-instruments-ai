import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Sidebar, type NavSection } from './sidebar'
import { Toc } from './toc'

/**
 * A documentation page: sidebar (md up), article, "On this page" (xl up), and
 * previous/next links. On phones the sidebar becomes a sideways tab strip.
 */
export function DocsPage({
  sections,
  current,
  navLabel,
  eyebrow,
  title,
  description,
  headings,
  children,
}: {
  sections: NavSection[]
  /** The href of this page, as it appears in sections. */
  current: string
  /** The nav's accessible name: "Design system", "Catalog". */
  navLabel: string
  /** Pixel-type line above the title: FOUNDATIONS · 03. */
  eyebrow: string
  title: string
  description?: string
  headings: { id: string; text: string }[]
  /** The article. Wrapped in .doc, the document styles. */
  children: ReactNode
}) {
  const pages = sections.flatMap((s) => s.items)
  const i = pages.findIndex((p) => p.href === current)
  const prev = i > 0 ? pages[i - 1] : undefined
  const next = i >= 0 ? pages[i + 1] : undefined
  const tabs = useRef<HTMLElement>(null)

  // On phones the tab strip scrolls sideways; keep the current page's tab in view.
  useEffect(() => {
    const nav = tabs.current
    const tab = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!nav || !tab) return
    const n = nav.getBoundingClientRect()
    const t = tab.getBoundingClientRect()
    nav.scrollLeft += t.left - n.left - (n.width - t.width) / 2
  }, [current])

  return (
    <div className="mx-auto grid max-w-page gap-12 px-4 md:grid-cols-[180px_minmax(0,1fr)] md:px-6 xl:grid-cols-[180px_minmax(0,1fr)_180px]">
      <aside className="hidden md:block">
        <div className="sticky top-header py-16">
          <Sidebar sections={sections} current={current} label={navLabel} />
        </div>
      </aside>

      <main className="min-w-0 py-12 md:py-16">
        <nav ref={tabs} aria-label={navLabel} className="-mx-4 mb-8 flex gap-4 overflow-x-auto border-b border-rule px-4 pb-3 text-small md:hidden">
          {pages.map((p) => (
            <Link
              key={p.href}
              to={p.href}
              className={p.href === current ? 'shrink-0 text-ink' : 'shrink-0 text-graphite'}
              aria-current={p.href === current ? 'page' : undefined}
            >
              {p.title}
            </Link>
          ))}
        </nav>
        <header className="max-w-measure">
          <div className="font-pixel text-pixel-label text-graphite">{eyebrow}</div>
          <h1 className="mt-2 text-display">{title}</h1>
          {description && <p className="mt-3 text-subhead font-normal text-graphite">{description}</p>}
        </header>

        <article className="doc mt-12">{children}</article>

        <nav className="mt-16 grid gap-4 border-t border-rule pt-6 sm:grid-cols-2" aria-label="Pagination">
          {prev ? (
            <Link to={prev.href} className="group">
              <span className="font-pixel text-pixel-label text-graphite">PREVIOUS</span>
              <div className="mt-1 group-hover:text-indigo">{prev.title}</div>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={next.href} className="group sm:text-right">
              <span className="font-pixel text-pixel-label text-graphite">NEXT</span>
              <div className="mt-1 group-hover:text-indigo">{next.title}</div>
            </Link>
          )}
        </nav>
      </main>

      <aside className="hidden xl:block">
        <div className="sticky top-header py-16">
          <Toc headings={headings} />
        </div>
      </aside>
    </div>
  )
}
