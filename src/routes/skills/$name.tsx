import { createFileRoute, notFound } from '@tanstack/react-router'
import { installCommand, sections, skillHref, skills } from '@/lib/site'
import { DocsPage } from '@/components/site/docs-page'
import { Command, PixelLabel } from '@/components/site/copy'

export const Route = createFileRoute('/skills/$name')({
  loader: ({ params }) => {
    const i = skills.findIndex((s) => s.name === params.name)
    if (i === -1) throw notFound()
    return { i }
  },
  head: ({ params }) => {
    const s = skills.find((x) => x.name === params.name)
    return { meta: s ? [{ title: `${s.name} · Blade Instruments AI` }, { name: 'description', content: s.description }] : [] }
  },
  component: SkillPage,
})

function SkillPage() {
  const { i } = Route.useLoaderData()
  const s = skills[i]
  return (
    <DocsPage
      sections={sections}
      current={skillHref(s.name)}
      navLabel="Catalog"
      eyebrow={`SKILL · ${String(i + 1).padStart(2, '0')}`}
      title={s.name}
      description={s.description}
      headings={s.headings}
    >
      <Command>{installCommand(s.name)}</Command>
      <dl className="grid grid-cols-[80px_minmax(0,1fr)] gap-x-4 sm:grid-cols-[120px_minmax(0,1fr)] gap-y-2 border-b border-rule pb-6 text-small">
        <dt>
          <PixelLabel>LOADS</PixelLabel>
        </dt>
        <dd className="text-graphite">
          {s.invocation === 'model' ? 'When the task matches its description' : `Only when you ask for it by name, like a prompt`}
        </dd>
        <dt>
          <PixelLabel>FILES</PixelLabel>
        </dt>
        <dd className="flex flex-wrap gap-x-4">
          {s.files.map((f) => (
            <a key={f} href={`/raw/${s.name}/${f}`} className="font-mono text-code text-indigo underline underline-offset-2">
              {f}
            </a>
          ))}
        </dd>
        {s.evals > 0 && (
          <>
            <dt>
              <PixelLabel>EVALS</PixelLabel>
            </dt>
            <dd className="text-graphite">{s.evals} trigger cases, kept in the repo</dd>
          </>
        )}
      </dl>
      <div className="doc" dangerouslySetInnerHTML={{ __html: s.html }} />
    </DocsPage>
  )
}
