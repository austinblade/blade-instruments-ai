# Blade Instruments AI

Skills for coding agents, from the workbench. Each one is a folder in the open [Agent Skills](https://agentskills.io) format, so it works in Claude Code, Codex, Cursor, Gemini CLI, pi and the rest.

## Install a skill

```sh
npx skills add https://ai.bladeinstruments.com --skill tdd
```

Leave off `--skill` to pick from the whole catalog. The [skills CLI](https://github.com/vercel-labs/skills) copies the skill into `.agents/skills/` and links it for each agent you choose.

## Run the site

```sh
pnpm install
pnpm dev
```

## How it's built

- **`skills/` is the source of truth.** `scripts/build-catalog.ts` validates each skill and writes the site's catalog, the discovery index at `/.well-known/agent-skills/index.json` (with a sha256 digest per skill), a `.md` or `.zip` per skill, and `/llms.txt`.
- **TanStack Start** on **Cloudflare Workers**, styled with the Blade Instruments standards and chrome from the [blade-instruments-ui](https://github.com/austinblade/blade-instruments-ui) registry (`pnpm standards`).
