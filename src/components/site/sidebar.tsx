import { Link } from '@tanstack/react-router'

export type NavLink = { href: string; title: string }
export type NavSection = {
  /** Set in pixel type above the section: FOUNDATIONS, SKILLS. */
  label: string
  items: NavLink[]
  /** Shown when the section has no items yet. */
  empty?: string
}

/** The docs sidebar: labelled sections of links, the current page marked with a vermilion pixel. */
export function Sidebar({ sections, current, label }: { sections: NavSection[]; current?: string; label: string }) {
  return (
    <nav aria-label={label} className="text-small">
      {sections.map((section, i) => (
        <div key={section.label} className={i ? 'mt-8' : undefined}>
          <div className="font-pixel text-pixel-label text-graphite">{section.label}</div>
          {section.items.length ? (
            <ul className="mt-2">
              {section.items.map((item) => {
                const active = item.href === current
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className={
                        active
                          ? 'flex items-center gap-2 py-1 text-ink'
                          : 'flex items-center gap-2 py-1 text-graphite hover:text-ink'
                      }
                      aria-current={active ? 'page' : undefined}
                    >
                      <span className={active ? 'size-1 bg-vermilion' : 'size-1'} aria-hidden="true" />
                      {item.title}
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-2 pl-3 text-graphite">{section.empty ?? 'None yet.'}</p>
          )}
        </div>
      ))}
    </nav>
  )
}
