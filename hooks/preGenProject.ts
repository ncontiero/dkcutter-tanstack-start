// Commands that run a package's binary: `pkgExec` an installed one, `pkgDlx` one it downloads.
// {{ dkcutter.add("pkgExec", "{{ {'npm': 'npx', 'pnpm': 'pnpm exec', 'yarn': 'yarn', 'bun': 'bunx'}[dkcutter.pkgManager] }}") }}
// {{ dkcutter.add("pkgDlx", "{{ {'npm': 'npx', 'pnpm': 'pnpm dlx', 'yarn': 'yarn dlx', 'bun': 'bunx'}[dkcutter.pkgManager] }}") }}

// And this add values in context for ease in conditions.
// {{ dkcutter.add("useHusky", "{{ 'husky' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useLintStaged", "{{ 'lintStaged' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useNanoStaged", "{{ 'nanoStaged' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useCommitlint", "{{ 'commitlint' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useReactCompiler", "{{ 'reactCompiler' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useParaglideJs", "{{ 'paraglideJs' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useSentry", "{{ 'sentry' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useEslintWithType", "{{ 'eslintTypeInfo' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useTriggerDev", "{{ 'triggerDev' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useTanstackQuery", "{{ 'tanstackQuery' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useShadcn", "{{ 'shadcn' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useTailwindTypography", "{{ 'tailwindTypography' in dkcutter.additionalTools }}") }}
// {{ dkcutter.add("useUnpic", "{{ 'unpic' in dkcutter.additionalTools }}") }}

// {{ dkcutter.add("useCloudflare", "{{ dkcutter.deployHost == 'cloudflare' }}") }}
// {{ dkcutter.add("useNetlify", "{{ dkcutter.deployHost == 'netlify' }}") }}
// Vercel uses Nitro to deploy.
// {{ dkcutter.add("useNitro", "{{ dkcutter.deployHost in ['nitro', 'vercel'] }}") }}

// {{ dkcutter.add("useReactHookForm", "{{ dkcutter.formLibrary == 'reactHookForm' }}") }}
// {{ dkcutter.add("useTanstackForm", "{{ dkcutter.formLibrary == 'tanstackForm' }}") }}

// {{ dkcutter.add("usePrisma", "{{ dkcutter.orm == 'prisma' }}") }}
// {{ dkcutter.add("useDrizzle", "{{ dkcutter.orm == 'drizzle' }}") }}
// Shared by both ORMs: `DATABASE_URL`, Docker Compose, the `db:*` scripts.
// {{ dkcutter.add("useDatabase", "{{ dkcutter.orm != 'none' }}") }}
