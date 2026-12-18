import { Link, createFileRoute } from '@tanstack/react-router'
import { REPO_URL, SITE_URL, skillHref, skills } from '@/lib/site'
import { Command } from '@/components/site/copy'
import { Wordmark } from '@/components/site/brand'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <main className="mx-auto max-w-page px-4 md:px-6">
      <section className="border-b border-rule py-12 md:py-24">
        <span className="font-pixel text-pixel-label text-graphite">AGENT TOOLS</span>
        <h1 className="mt-3 text-display sm:text-hero md:text-hero-large">
          Blade
          <br />
          Instruments
        </h1>
        <p className="mt-4 max-w-lede text-subhead font-normal text-graphite">
          Skills for coding agents, from the workbench. One command puts any of them in your project.
        </p>
      </section>

      <section className="grid gap-12 border-b border-rule py-12 md:grid-cols-[240px_1fr] md:py-16">
        <div>
          <span className="font-pixel text-pixel-label text-graphite">SKILLS</span>
          <p className="mt-2 text-small text-graphite">What the agent loads when the task matches.</p>
        </div>
        <ol className="border-t border-rule">
          {skills.map((s, i) => (
            <li key={s.name}>
              <Link
                to={skillHref(s.name)}
                className="group grid grid-cols-[40px_1fr] items-baseline gap-4 border-b border-rule py-4 sm:grid-cols-[40px_200px_1fr]"
              >
                <span className="font-pixel text-pixel-label text-graphite">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-mono text-code group-hover:text-indigo">{s.name}</span>
                <span className="col-start-2 text-graphite sm:col-start-3">{s.description}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-12 border-b border-rule py-12 md:grid-cols-[240px_1fr] md:py-16">
        <div>
          <span className="font-pixel text-pixel-label text-graphite">USE THEM</span>
          <p className="mt-2 text-small text-graphite">In any agent that reads SKILL.md.</p>
        </div>
        <div className="min-w-0 max-w-column">
          <p>
            Each skill is a folder in the open Agent Skills format, so it works in Claude Code, Codex, Cursor, Gemini CLI and
            the rest. Pick the ones you want and which agents to install them for:
          </p>
          <Command className="mt-4">{`npx skills add ${SITE_URL}`}</Command>
          <p className="mt-4 text-small text-graphite">
            Or name one with <code className="font-mono text-code">--skill</code>, as each skill’s page shows. For AI tools, the
            catalog is at{' '}
            <a href="/llms.txt" className="text-indigo underline underline-offset-2">
              /llms.txt
            </a>
            .
          </p>
        </div>
      </section>

      <footer className="flex flex-wrap items-baseline justify-between gap-4 py-12 text-small text-graphite">
        <Wordmark className="text-ink" />
        <span>
          Open source.{' '}
          <a href={REPO_URL} className="text-indigo underline underline-offset-2">
            View the repository
          </a>
          .
        </span>
      </footer>
    </main>
  )
}
