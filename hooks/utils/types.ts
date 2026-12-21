import type { PackageManager } from "dkcutter/utils";

export type { PackageManager };
export type AuthProvider = "none" | "clerk" | "betterAuth";
export type Orm = "none" | "prisma" | "drizzle";
export type FormLibrary = "none" | "reactHookForm" | "tanstackForm";
export type AgentSkill =
  | "betterAuth"
  | "clerk"
  | "prisma"
  | "shadcn"
  | "sentry"
  | "triggerDev"
  | "cloudflare"
  | "netlify"
  | "vercel"
  | "reactBestPractices"
  | "webDesignGuidelines"
  | "webQuality"
  | "frontendDesign"
  | "agentBrowser"
  | "writingForAgents";
export type AutomatedDepsUpdater = "none" | "renovate" | "dependabot";
export type DeployHost = "none" | "cloudflare" | "netlify" | "nitro" | "vercel";

export interface ContextProps {
  default: boolean;
  projectSlug: string;
  pkgManager: PackageManager;
  authProvider: AuthProvider;
  orm: Orm;
  formLibrary: FormLibrary;
  useHusky: boolean;
  useLintStaged: boolean;
  useNanoStaged: boolean;
  useCommitlint: boolean;
  useReactCompiler: boolean;
  useReactHookForm: boolean;
  useTanstackForm: boolean;
  useParaglideJs: boolean;
  useSentry: boolean;
  useEslintWithType: boolean;
  usePrisma: boolean;
  useDrizzle: boolean;
  useDatabase: boolean;
  useTriggerDev: boolean;
  useTanstackQuery: boolean;
  useShadcn: boolean;
  useTailwindTypography: boolean;
  useUnpic: boolean;
  useServerComponents: boolean;
  useDockerCompose: boolean;
  automatedDepsUpdater: AutomatedDepsUpdater;
  deployHost: DeployHost;
  agentSkills: AgentSkill[];
  useCloudflare: boolean;
  useNetlify: boolean;
  useNitro: boolean;
  installDependencies: boolean;
  initializeGit: boolean;
}

export interface SetFlagProps {
  filePath: string;
  flag: string;
  length?: number;
  value?: string;
  formatted?: string;
}
