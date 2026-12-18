import { Link } from '@tanstack/react-router'
import { Plate, Wordmark } from './brand'
import { Search, type SearchEntry } from './search'
import { ThemeToggle } from './theme-toggle'

/**
 * The site header: one mark (the plate on phones, the wordmark from sm up),
 * the site's label, search, the theme toggle and the repo link.
 */
export function Header({
  label,
  repoUrl,
  search,
  searchPlaceholder,
}: {
  /** The site within Blade Instruments, set in pixel type: UI, AI. */
  label: string
  repoUrl?: string
  search: SearchEntry[]
  searchPlaceholder?: string
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex h-header max-w-page items-center gap-4 px-4 md:px-6">
        <Link to="/" className="flex items-center gap-3" aria-label={`Blade Instruments ${label}, home`}>
          <Plate size={24} className="sm:hidden" />
          <Wordmark className="hidden whitespace-nowrap sm:inline-flex" />
          <span className="font-pixel text-pixel-label text-graphite">{label}</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Search entries={search} title={`Search Blade Instruments ${label}`} placeholder={searchPlaceholder} />
          <ThemeToggle />
          {repoUrl && (
            <a href={repoUrl} className="hidden h-8 items-center px-2 text-small text-graphite hover:text-ink sm:flex">
              GitHub
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
