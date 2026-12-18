import type { NavSection } from '@/components/site/sidebar'
import type { SearchEntry } from '@/components/site/search'
import catalog from '@/generated/catalog.json'

// The one place the public URL lives.
export const SITE_URL = 'https://ai.bladeinstruments.com'
export const REPO_URL = 'https://github.com/austinblade/blade-instruments-ai'

export type Skill = (typeof catalog.skills)[number]
export const skills: Skill[] = catalog.skills

export const skillHref = (name: string) => `/skills/${name}`
export const installCommand = (name: string) => `npx skills add ${SITE_URL} --skill ${name}`

export const sections: NavSection[] = [
  { label: 'SKILLS', items: skills.map((s) => ({ href: skillHref(s.name), title: s.name })) },
  { label: 'AGENTS', items: [] },
  { label: 'RULES', items: [] },
]

export const searchEntries: SearchEntry[] = skills.map((s) => ({
  href: skillHref(s.name),
  title: s.name,
  description: s.description,
  headings: s.headings,
}))
