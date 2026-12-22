# Project Generation Options

This page describes all the template options that will be prompted by the [DKCutter CLI](https://github.com/ncontiero/dkcutter) prior to generating your project.

- **Project name**: Your project's human-readable name, capitals and spaces allowed.

- **Project slug**: Your project's slug without spaces. Used to name your repo and in other places.

- **Project description**: Describes your project and gets used in places like README.md and such.

- **Author name**: This is you! The value goes into places like LICENSE and such.

- **Project version**: The version of the project at its inception.

- **Authentication Provider**: Indicates whether the project should be configured using the following authentication providers:
  - None
  - [Clerk](https://clerk.com/): Hosted user accounts with prebuilt sign-in UI and social providers.
  - [Better Auth](https://www.better-auth.com/): Self-hosted user accounts and sessions.

- **ORM**: Indicates which ORM the project should use to access a PostgreSQL database:
  - None
  - [Prisma](https://www.prisma.io/): Schema-first ORM with generated client, migrations and Prisma Studio.
  - [Drizzle](https://orm.drizzle.team/): Lightweight TypeScript ORM with a SQL-like query builder and schema in code.

- **Form Library**: Indicates which library the project should use for forms (validated with [Zod](https://zod.dev/)). With Better Auth, the sign-in and sign-up forms use it:
  - None
  - [React Hook Form](https://react-hook-form.com/): Performant, flexible and extensible forms with easy-to-use validation.
  - [TanStack Form](https://tanstack.com/form/latest): Headless, type-safe form state management, with reusable fields through `useAppForm` (`src/hooks/form.ts`).

- **Additional Tools**: Select additional tools to use:
  - [Husky](https://typicode.github.io/husky/): Modern native git hooks made easy.
  - [Lint Staged](https://github.com/lint-staged/lint-staged): Run linters against staged git files.
  - [Nano Staged](https://github.com/usmanyunusov/nano-staged): Tiny tool to run commands for modified, staged, and committed files.
  - [Commitlint](https://commitlint.js.org/): Lint commit messages.
  - [React Compiler](https://react.dev/learn/react-compiler): Automatically optimize React component renders.
  - [Paraglide JS](https://paraglidejs.com): Fully type-safe and framework-agnostic i18n by inlang.
  - [Sentry](https://sentry.io/): Application monitoring and error tracking software.
  - [ESLint + Type Information](https://typescript-eslint.io/getting-started/typed-linting): Enable ESLint rules that require type information.
  - [Trigger.dev](https://trigger.dev/): The open source background jobs platform.
  - [Tanstack Query](https://tanstack.com/query/latest): Powerful asynchronous state management for TS/JS.
  - [Shadcn](https://ui.shadcn.com/): Copy-paste accessible UI components (Tailwind + Radix primitives).
  - [Tailwind CSS Typography](https://github.com/tailwindlabs/tailwindcss-typography): A plugin that provides a set of prose classes you can use to add beautiful typographic defaults to any vanilla HTML.
  - [Unpic](https://unpic.pics): High-performance, framework-agnostic image component.

- **React Server Components**: Indicates whether the project should enable React Server Components (RSC) functionality (Experimental in TanStack Start). [See more](https://tanstack.com/start/latest/docs/framework/react/guide/server-components).

- **Docker Compose**: Indicates whether to add Docker Compose to the project to easily spin up a local database (only prompted if an ORM is selected).

- **Automated Deps Updater**: Indicates whether the project should be configured using the following automated deps updater:
  - None
  - [Mend Renovate](https://docs.renovatebot.com/)
  - [Github Dependabot](https://docs.github.com/code-security/dependabot/working-with-dependabot/dependabot-options-reference)

- **Deployment Host**: Indicates the hosting provider the application will be configured for:
  - None
  - [Cloudflare](https://workers.cloudflare.com/): Deploy to Cloudflare Workers (edge runtime, KV/D1/R2 bindings).
  - [Netlify](https://www.netlify.com/): Deploy to Netlify (Functions and Edge Functions).
  - [Nitro (agnostic)](https://nitro.build): Generic Nitro adapter (deploy to any Node-compatible host).
  - [Vercel](https://vercel.com/): Deploy to Vercel (Serverless Functions and Edge Middleware).

- **Use Bun Runtime**: Indicates whether the project should use [Bun](https://bun.sh/) as the server runtime (only prompted if Bun is the chosen package manager, and not for Cloudflare, whose config only loads on Node.js).

- **Agent Skills**: Indicates which [Agent Skills](https://agentskills.io) to install with the [`skills`](https://skills.sh) CLI after generation, in `.agents/skills/` (linked into `.claude/skills/`) and pinned in `skills-lock.json`. They're downloaded from each project's repository; a failed download only prints the command to run later.
  - For the selected tools (each one is only available with its tool): Better Auth, Clerk, Prisma, shadcn/ui, Sentry, Trigger.dev, Cloudflare Workers, [Netlify](https://github.com/netlify/context-and-tools), Vercel ([CLI](https://github.com/vercel/vercel) and [deploys](https://github.com/vercel-labs/agent-skills)).
  - General: React best practices and Web design guidelines ([Vercel](https://github.com/vercel-labs/agent-skills)), Web quality ([performance, Core Web Vitals, accessibility, SEO and best practices audits](https://github.com/addyosmani/web-quality-skills)), [Frontend design](https://github.com/anthropics/skills), [Agent Browser](https://github.com/vercel-labs/agent-browser) (needs the `agent-browser` CLI installed globally) and [Writing for agents](https://github.com/mattpocock/skills) (to edit `AGENTS.md`, `CLAUDE.md` and skills).

- **Install Dependencies**: Indicates whether the dependencies should be automatically installed right after project generation.

- **Initialize Git**: Indicates whether a Git repository should be initialized with an initial commit.
