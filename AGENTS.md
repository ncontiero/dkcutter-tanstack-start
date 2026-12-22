# AGENTS.md

A [DKCutter](https://dkcutter.ncontiero.com/) template (cookiecutter-style) that scaffolds TanStack Start apps. The product is the **generated project**: this repo holds its template, the generation hooks and the tests that generate it. Package manager: **Bun**.

## Verifying a change

`bun run check` (lint + typecheck) covers only the root, `hooks/` and `tests/`. Files in `template/` aren't valid code until rendered, so only generating projects verifies them:

- `bun run test`: generates and lints every combination in `tests/constants.ts` (about 3 minutes). While iterating, filter by option: `bunx vitest run -t "authprovider-clerk"` (names are `key-value_key-value`, lowercased, commas as `_`).
- `bun run test:typecheck`: also installs and typechecks each project and, for the ones with authentication, builds it and checks that the build leaves `routeTree.gen.ts` as `generate-routes` wrote it. Slow: filter it with `-t` too. It's the only check of the template's types, so run it for the combinations whose TypeScript you changed.
- `bun run generate -o <existing folder> --orm prisma -y`: generates one project, to read the rendered output. Every key in `dkcutter.json` is a flag.

A change is done when `check` passes and so do the tests of every combination it affects. CI runs both (`test:typecheck` only for three combinations), with the tests on Ubuntu, Windows and macOS: build paths in hooks with `node:path`. The tests install with Bun, so only CI's `install` job covers pnpm, npm and Yarn, including the pnpm and npm allow lists (`allowBuilds`, `trustPolicyExclude`, `allowScripts`).

Commits follow Conventional Commits, checked by commitlint.

## How generation works

1. **`dkcutter.json`** defines the prompts. Keys prefixed with `_` are computed values.
2. **`hooks/preGenProject.ts`** derives the flags templates and hooks read, with `dkcutter.add(...)`. Two are broader than their names: `useNitro` is true for `nitro` and `vercel`, and `useDatabase` for both ORMs. It also adds `pkgExec` and `pkgDlx`, the package manager's commands to run a package: use them instead of a condition on `pkgManager`.
3. **`template/{{dkcutter.projectSlug}}/`** is rendered with Nunjucks. It's a **superset**: `package.json` lists every dependency and script, and the files of every feature exist.
4. **`hooks/postGenProject.ts`** prunes the superset inside the generated project. For each disabled feature it fills `REMOVE_DEPS`, `REMOVE_DEV_DEPS` and `FILES_TO_REMOVE`, and it deletes or composes `SCRIPTS` (Prisma, Sentry, Paraglide and Trigger.dev wrap `build`, `dev` or `postinstall`).

## Adding an option

An option is complete when each of these covers it:

1. `dkcutter.json`: the choice, `disabled` when it depends on another option.
2. `hooks/preGenProject.ts`: its `use*` flag.
3. `hooks/utils/types.ts` (`ContextProps`) and `CTX` in `hooks/postGenProject.ts`: the same flag.
4. `template/`: files, dependencies and conditional blocks, including the generated `README.md` and `AGENTS.md`.
5. `hooks/postGenProject.ts`: pruning when it's disabled.
6. `tests/constants.ts`: a supported combination, and an unsupported one if the CLI must reject it.
7. `README.md` (flag table) and `docs/project-generation-options.md`.

## Root dependencies the tests need

`bun run test` doesn't install the generated projects, so their lint resolves packages from the **root** `node_modules`. Mirror in the root `devDependencies`, at the template's version:

- every package the template's `eslint.config.js` imports or loads;
- the packages `@ncontiero/eslint-config` detects to enable rules (`react`, `@tanstack/react-router`, `tailwindcss`). Without them, `test` skips those rules silently.

The root and the template install two TypeScript versions: `@typescript/native` (7) provides `tsc`, and `typescript` (6) is the API ESLint needs until typescript-eslint supports 7. Update both places together.

## Agent skills option

`AGENT_SKILLS` in `hooks/helpers/agentSkills.ts` maps each `agentSkills` choice to the repositories the `skills` CLI installs from.

- Use the `name` in the `SKILL.md` frontmatter, which can differ from its folder.
- Point to a repository with the **built** skill. Some hold only its sources, and install a `SKILL.md` whose links are broken.
- Include the sibling skills a skill links to.

The tests set `SKIP_AGENT_SKILLS=true`, so they pass even if a skill was renamed or removed. Verify a changed choice by generating a project with it and checking that every skill is in `.agents/skills/` with the files it links to.
