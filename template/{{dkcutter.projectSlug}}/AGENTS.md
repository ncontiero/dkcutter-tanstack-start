{%- set hasAgentSkills = (dkcutter.agentSkills | string) not in ["", "none"] -%}
# AGENTS.md

[TanStack Start](https://tanstack.com/start/latest) app: React 19, file-based routes in `src/routes/`, Tailwind CSS v4. Package manager: **{{ dkcutter.pkgManager }}**.

A change is done when `{{ dkcutter.pkgManager }} run check` (lint + typecheck) passes. `{{ dkcutter.pkgManager }} run lint:fix` fixes formatting and import order.

Two TypeScript versions are installed: `@typescript/native` is TypeScript 7, which provides `tsc`, and `typescript` is TypeScript 6, whose API ESLint needs until typescript-eslint supports 7.
{%- if dkcutter.deployHost != "none" %}

Before deploying to {{ {'cloudflare': 'Cloudflare Workers', 'netlify': 'Netlify', 'nitro': 'a Node-compatible host with Nitro', 'vercel': 'Vercel'}[dkcutter.deployHost] }}, read the deploy section of `README.md`.
{%- endif %}

## Generated files

Change the source, then regenerate:

- `src/routeTree.gen.ts`, from `src/routes/`: `{{ dkcutter.pkgManager }} run generate-routes` (the dev server also does it). `routeTreeFileFooter` in `tsr.config.json` mirrors the footer Start adds{% if not (dkcutter.authProvider == "clerk" or dkcutter.useSentry) %}: update it if you add `src/start.ts`{% endif %}.
{%- if dkcutter.usePrisma %}
- `src/lib/generated/`, from `prisma/schema.prisma`: `{{ dkcutter.pkgManager }} run db:generate`.{% if dkcutter.useCloudflare %} `prisma` only runs on Workers: outside them (seed{% if dkcutter.useTriggerDev %}, Trigger.dev tasks{% endif %}), use `prisma-node`.{% endif %}
{%- endif %}
{%- if dkcutter.useParaglideJs %}
- `src/paraglide/`, from `messages/`: `{{ dkcutter.pkgManager }} run paraglide:compile`.
{%- endif %}
{%- if dkcutter.useCloudflare %}
- `.cloudflare/types/`, from `cloudflare.config.ts`: `{{ dkcutter.pkgManager }} run cf-typegen` (the dev server and the build also do it).
{%- endif %}
{%- if hasAgentSkills %}
- `.agents/skills/` (linked into `.claude/skills/`), from the repositories in `skills-lock.json`: `{{ dkcutter.pkgDlx }} skills update`. Add skills with `{{ dkcutter.pkgDlx }} skills add <owner/repo>`.
{%- endif %}
{%- if dkcutter.authProvider == "clerk" or dkcutter.useSentry or dkcutter.useParaglideJs %}

## Server entry points
{% if dkcutter.authProvider == "clerk" or dkcutter.useSentry %}
- `src/start.ts`: global request and server function middleware. Keep `csrfMiddleware` there: having a `start.ts` turns off Start's automatic CSRF protection.
{%- endif %}
{%- if dkcutter.useSentry and dkcutter.useCloudflare %}
- `src/worker.ts`: the Worker's entry. It initializes Sentry, then hands requests to `src/server.ts`.
{%- endif %}
{%- if dkcutter.useParaglideJs or dkcutter.useSentry %}
- `src/server.ts`: wraps every request{% if dkcutter.useSentry %} with the Sentry tunnel{% endif %}{% if dkcutter.useSentry and dkcutter.useParaglideJs %} and{% endif %}{% if dkcutter.useParaglideJs %} with the Paraglide locale middleware{% endif %}.
{%- endif %}
{%- endif %}

## Conventions

- Import from `src/` with the `@/` alias.
- Write Tailwind classes directly in `className`: the class lint rules and IntelliSense only see them there.
- Add environment variables to both `src/env.ts` and `.env.example`, and read them from `env`. Browser variables need the `VITE_` prefix. Values go in `.env.local`, which stays out of git.{% if dkcutter.useCloudflare %} Declare the server ones in `cloudflare.config.ts` too (`worker.env`): the Worker doesn't receive the others.{% endif %}
{%- if dkcutter.useShadcn %}
- Add shadcn/ui components with `{{ dkcutter.pkgExec }} shadcn add <component>`, then run `{{ dkcutter.pkgManager }} run lint:fix`. They're built on [Base UI](https://base-ui.com/), whose API differs from Radix (`render` instead of `asChild`).
{%- endif %}
{%- if dkcutter.useReactHookForm %}
- Build forms with `useForm`, `zodResolver` and a Zod schema.
{%- elif dkcutter.useTanstackForm %}
- Build forms with `useAppForm` (`src/hooks/form.ts`) and a Zod schema in `validators`. Add reusable fields to `src/components/form.tsx` and register them in `src/hooks/form.ts`.
{%- endif %}
{%- if dkcutter.useParaglideJs %}
- Put user-facing text in every `messages/*.json` file and render it with `m.key()` from `@/paraglide/messages`. Name the key statically: `m[key]` bundles every message.
- Write links without the locale (`/about`): the router localizes them.
{%- endif %}
{%- if dkcutter.useCommitlint %}
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), checked by commitlint.
{%- endif %}
{%- if dkcutter.useDatabase %}

## Database

{% if dkcutter.usePrisma -%}
To change the schema, edit `prisma/schema.prisma` and run `{{ dkcutter.pkgManager }} run db:migrate`, which creates the migration and applies it.
{%- else -%}
To change the schema, edit `src/lib/db/schema.ts`, run `{{ dkcutter.pkgManager }} run db:generate` to create the migration and `{{ dkcutter.pkgManager }} run db:migrate` to apply it. Write the keys in camelCase: `casing` stores the columns in snake_case.
{%- endif %}
{%- if dkcutter.authProvider == "betterAuth" %}

When adding a Better Auth plugin, add its tables to the schema too, with `uuid` ids like the existing ones (`advanced.database.generateId: "uuid"`).
{%- if dkcutter.usePrisma %} `{{ dkcutter.pkgDlx }} auth@latest generate` adds them to `prisma/schema.prisma`, keeping the existing models. Then change the id default it writes, `dbgenerated("pg_catalog.gen_random_uuid()")`, to `dbgenerated("gen_random_uuid()")`: Postgres drops the prefix, so Prisma would otherwise see a schema difference on every migration.
{%- else %} `{{ dkcutter.pkgDlx }} auth@latest generate --output <new file>` writes them, replacing the whole target: use a new file and copy the new tables into `src/lib/db/schema.ts`.
{%- endif %}
{%- endif %}
{%- endif %}
{%- if 'agentBrowser' in dkcutter.agentSkills %}

## Checking the app in a browser

The `agent-browser` skill needs its CLI. If the command is missing, ask the user to run `npm i -g agent-browser && agent-browser install`.
{%- endif %}
