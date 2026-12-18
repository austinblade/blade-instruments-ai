# AGENTS.md

After changing anything, run `pnpm check` (catalog, types, lint) and fix every error. `pnpm build` runs it too, so a deploy can't ship a violation.

## The catalog

`skills/<name>/` is the single source of truth: one folder per skill in the [Agent Skills format](https://agentskills.io/specification). `pnpm catalog` validates every skill and generates the site's data, the `/.well-known/agent-skills/` index that `npx skills add` reads, `public/raw/` and `public/llms.txt`. Don't edit generated files.

- **`SKILL.md`** has frontmatter with `name` (the folder's name: lowercase letters, digits, single hyphens) and `description` (at most 1024 characters: what it does, then "Use when…"). It stays under 500 lines; detail goes in `references/`.
- **Every relative link** in `SKILL.md` must reach a file in the skill. The installed copy has nothing else.
- **A skill stands alone.** It can't rely on another skill being installed, or on tools only one agent has.
- **`evals/`** stays in the repo and isn't published.
- **Prompts are skills** with `disable-model-invocation: true`: the agent loads them only when asked for by name.

## Standards are installed, not copied

The design standards and site chrome come from blade-instruments-ui's registry, installed with `pnpm standards`. These files belong to it, so don't edit them here:

- `src/styles/blade-instruments/`, `eslint.blade-instruments.js`
- `src/components/site/`, `src/lib/utils.ts`, `public/brand/`

To change one, change it in blade-instruments-ui and reinstall. Site-specific styles go in `src/styles/app.css`, lint exceptions in `eslint.config.js`. Before the UI site is deployed, install from its dev server: `BI_REGISTRY=http://localhost:5173/r pnpm standards`.

The standards themselves (spacing scale, sizes, breakpoints and a 320px minimum width, type styles, token colours only, square corners, no arbitrary values) are enforced by lint; the Foundations pages at ui.bladeinstruments.com explain them.
