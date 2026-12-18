import { useEffect, useState } from 'react'

type Heading = { id: string; text: string }

/** "On this page", read from the rendered article's h2s. */
export function Toc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null)

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [headings])

  if (!headings.length) return null
  return (
    <nav aria-label="On this page" className="text-small">
      <div className="font-pixel text-pixel-label text-graphite">ON THIS PAGE</div>
      <ul className="mt-2">
        {headings.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`} className={h.id === active ? 'block py-1 text-ink' : 'block py-1 text-graphite hover:text-ink'}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
