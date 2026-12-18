// skills/<name>/ is the single source of truth. This script checks every skill
// against the Agent Skills spec (agentskills.io/specification) and writes:
//   src/generated/catalog.json                 what the site renders
//   public/.well-known/agent-skills/index.json the discovery index, so
//                                              `npx skills add <site> --skill <name>` works
//   public/.well-known/agent-skills/<name>.md  a skill with no other files, or
//   public/.well-known/agent-skills/<name>.zip a skill with references or scripts
//   public/raw/<name>/<path>                   every published file, for the site to link to
//   public/llms.txt                            the catalog as plain text for AI tools
// evals/ stays in the repo: it tests the skill, and installing it helps no one.
// Run with: node scripts/build-catalog.ts
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { crc32, deflateRawSync } from 'node:zlib'
import { parse as parseYaml } from 'yaml'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeSlug from 'rehype-slug'
import rehypeShiki from '@shikijs/rehype'
import rehypeStringify from 'rehype-stringify'
import { createCssVariablesTheme } from 'shiki'

const SITE_URL = 'https://ai.bladeinstruments.com'
const SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json'
const NAME = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/
const FIELDS = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools', 'disable-model-invocation', 'argument-hint'])
const UNPUBLISHED = ['evals/']
const MAX_LINES = 500

// Code colours come from the brand tokens (--code-* in the standards' index.css).
const theme = createCssVariablesTheme({ name: 'blade', variablePrefix: '--code-', variableDefaults: {}, fontStyle: true })
const render = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSlug)
  .use(rehypeShiki, { theme })
  .use(rehypeStringify)

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')

const problems: string[] = []
const fail = (skill: string, message: string) => problems.push(`skills/${skill}: ${message}`)

function walk(dir: string, base = ''): string[] {
  return readdirSync(join(dir, base), { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.'))
    .flatMap((e) => {
      const rel = base ? `${base}/${e.name}` : e.name
      return e.isDirectory() ? walk(dir, rel) : [rel]
    })
    .sort()
}

// A minimal zip writer. Every entry is dated 1980-01-01, so the same files always
// make the same bytes, and the digest only changes with the content. Zip rather
// than .tar.gz: hosts serve .gz with Content-Encoding: gzip, the client then
// unzips it in transit, and the digest no longer matches.
function zip(files: { path: string; data: Buffer; mode: number }[]) {
  const local: Buffer[] = []
  const central: Buffer[] = []
  let offset = 0
  for (const f of files) {
    const name = Buffer.from(f.path, 'utf8')
    const body = deflateRawSync(f.data, { level: 9 })
    const crc = crc32(f.data)
    const head = Buffer.alloc(30)
    head.writeUInt32LE(0x04034b50, 0)
    head.writeUInt16LE(20, 4) // version needed
    head.writeUInt16LE(0x0800, 6) // UTF-8 names
    head.writeUInt16LE(8, 8) // deflate
    head.writeUInt16LE(0, 10) // 00:00
    head.writeUInt16LE(0x21, 12) // 1980-01-01
    head.writeUInt32LE(crc, 14)
    head.writeUInt32LE(body.length, 18)
    head.writeUInt32LE(f.data.length, 22)
    head.writeUInt16LE(name.length, 26)
    head.writeUInt16LE(0, 28)
    local.push(head, name, body)

    const dir = Buffer.alloc(46)
    dir.writeUInt32LE(0x02014b50, 0)
    dir.writeUInt16LE(0x031e, 4) // made by Unix, so the mode below is read
    head.copy(dir, 6, 4, 30) // version needed through name length
    dir.writeUInt16LE(0, 30) // extra
    dir.writeUInt16LE(0, 32) // comment
    dir.writeUInt16LE(0, 34) // disk
    dir.writeUInt16LE(0, 36) // internal attributes
    dir.writeUInt32LE(((0o100000 | f.mode) << 16) >>> 0, 38)
    dir.writeUInt32LE(offset, 42)
    central.push(dir, name)
    offset += head.length + name.length + body.length
  }
  const size = central.reduce((n, b) => n + b.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(size, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...local, ...central, end])
}

type Heading = { id: string; text: string }
type Skill = {
  name: string
  description: string
  /** "model": the agent loads it when the task matches; "user": only when asked for by name, like a prompt. */
  invocation: 'model' | 'user'
  argumentHint?: string
  files: string[]
  evals: number
  headings: Heading[]
  html: string
}

const skills: Skill[] = []
const index: { name: string; type: 'skill-md' | 'archive'; description: string; url: string; digest: string }[] = []

rmSync('public/.well-known/agent-skills', { recursive: true, force: true })
rmSync('public/raw', { recursive: true, force: true })
mkdirSync('public/.well-known/agent-skills', { recursive: true })

for (const dir of readdirSync('skills').sort()) {
  const root = join('skills', dir)
  if (!statSync(root).isDirectory()) continue
  const raw = readFileSync(join(root, 'SKILL.md'), 'utf8')
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(raw)
  if (!fm) {
    fail(dir, 'SKILL.md has no frontmatter')
    continue
  }
  const meta = parseYaml(fm[1]) as Record<string, unknown>
  const name = String(meta.name ?? '')
  const description = String(meta.description ?? '')
  const body = raw.slice(fm[0].length)

  if (name !== dir) fail(dir, `name "${name}" must match its folder`)
  if (!NAME.test(name)) fail(dir, 'name must be 1-64 lowercase letters, digits and single hyphens')
  if (!description) fail(dir, 'description is required')
  if (description.length > 1024) fail(dir, `description is ${description.length} characters; the limit is 1024`)
  for (const key of Object.keys(meta)) if (!FIELDS.has(key)) fail(dir, `unknown frontmatter field "${key}"`)
  const lines = raw.split('\n').length
  if (lines > MAX_LINES) fail(dir, `SKILL.md is ${lines} lines; keep it under ${MAX_LINES} and move detail into references/`)

  const all = walk(root)
  const files = all.filter((f) => !UNPUBLISHED.some((p) => f.startsWith(p)))
  const evalsFile = join(root, 'evals/cases.json')
  const evals = all.includes('evals/cases.json') ? (JSON.parse(readFileSync(evalsFile, 'utf8')) as unknown[]).length : 0

  // Every relative link must reach a published file, or the installed skill is broken.
  for (const [, target] of body.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
    if (/^[a-z]+:/i.test(target) || target.startsWith('/')) continue
    const path = posix.normalize(target)
    if (!files.includes(path)) fail(dir, `links to ${target}, which isn't a published file of this skill`)
  }

  const headings = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ id: slugify(m[1]), text: m[1].replace(/[`*_]/g, '').trim() }))
  // The page header already names the skill, so a leading "# Title" would repeat it.
  const article = body.replace(/^\s*#\s+[^\n]*\n/, '')
  const html = String(await render.process(article)).replace(
    /href="(?![a-z]+:|\/|#)([^"]+)"/gi,
    (_, target: string) => `href="/raw/${name}/${posix.normalize(target)}"`,
  )

  for (const f of files) {
    const out = join('public/raw', name, f)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, readFileSync(join(root, f)))
  }

  const single = files.length === 1
  const artifact = single
    ? readFileSync(join(root, 'SKILL.md'))
    : zip(files.map((f) => ({ path: f, data: readFileSync(join(root, f)), mode: statSync(join(root, f)).mode & 0o111 ? 0o755 : 0o644 })))
  const file = single ? `${name}.md` : `${name}.zip`
  writeFileSync(join('public/.well-known/agent-skills', file), artifact)
  index.push({
    name,
    type: single ? 'skill-md' : 'archive',
    description,
    url: file,
    digest: `sha256:${createHash('sha256').update(artifact).digest('hex')}`,
  })

  skills.push({
    name,
    description,
    invocation: meta['disable-model-invocation'] === true ? 'user' : 'model',
    argumentHint: typeof meta['argument-hint'] === 'string' ? meta['argument-hint'] : undefined,
    files,
    evals,
    headings,
    html,
  })
}

if (problems.length) {
  console.error(`catalog: ${problems.length} problem${problems.length === 1 ? '' : 's'}\n  ${problems.join('\n  ')}`)
  process.exit(1)
}

mkdirSync('src/generated', { recursive: true })
writeFileSync('src/generated/catalog.json', JSON.stringify({ skills }, null, 2) + '\n')
writeFileSync('public/.well-known/agent-skills/index.json', JSON.stringify({ $schema: SCHEMA, skills: index }, null, 2) + '\n')

const llms = [
  '# Blade Instruments AI',
  '',
  '> Skills for coding agents, in the Agent Skills format (SKILL.md). Install one into a project with',
  `> \`npx skills add ${SITE_URL} --skill <name>\`.`,
  '',
  '## Skills',
  '',
  ...skills.map((s) => `- [${s.name}](${SITE_URL}/skills/${s.name}): ${s.description}`),
  '',
]
writeFileSync('public/llms.txt', llms.join('\n'))

console.log(`catalog: ${skills.length} skills -> src/generated/catalog.json, public/.well-known/agent-skills, public/raw, public/llms.txt`)
