import type { AgentSkill, ContextProps, PackageManager } from "../utils/types";
import { colorize, logger, spinner } from "dkcutter/utils";
import { x } from "tinyexec";

const SKILLS_CLI = "skills@1.9.0";
// `universal` installs to `.agents/skills/` (Cursor, Codex, Copilot, Gemini CLI, OpenCode...),
// `claude-code` links them into `.claude/skills/`.
const AGENTS = ["universal", "claude-code"];

interface SkillSource {
  /** GitHub `owner/repo` the skills are installed from. */
  source: string;
  /** Skill names, as in each `SKILL.md` frontmatter. */
  skills: string[];
}

/** The context fields that decide which skills fit the project. */
export type AgentSkillContext = Pick<
  ContextProps,
  | "agentSkills"
  | "authProvider"
  | "deployHost"
  | "useCloudflare"
  | "useNetlify"
  | "usePrisma"
  | "useSentry"
  | "useShadcn"
  | "useTriggerDev"
>;

interface AgentSkillDefinition {
  sources: SkillSource[];
  /** Whether the skill fits the generated project, for library skills. */
  isAvailable?: (ctx: AgentSkillContext) => boolean;
}

export const AGENT_SKILLS: Record<AgentSkill, AgentSkillDefinition> = {
  betterAuth: {
    sources: [
      {
        source: "better-auth/skills",
        skills: [
          "better-auth-best-practices",
          "better-auth-security-best-practices",
          "email-and-password-best-practices",
        ],
      },
    ],
    isAvailable: (ctx) => ctx.authProvider === "betterAuth",
  },
  clerk: {
    sources: [{ source: "clerk/skills", skills: ["clerk-tanstack-patterns"] }],
    isAvailable: (ctx) => ctx.authProvider === "clerk",
  },
  prisma: {
    sources: [
      { source: "prisma/skills", skills: ["prisma-client-api", "prisma-cli"] },
    ],
    isAvailable: (ctx) => ctx.usePrisma,
  },
  shadcn: {
    sources: [{ source: "shadcn-ui/ui", skills: ["shadcn"] }],
    isAvailable: (ctx) => ctx.useShadcn,
  },
  sentry: {
    // `getsentry/sentry-for-ai` holds the skills' sources, without the references the
    // build adds: install the built ones.
    sources: [
      { source: "getsentry/agent-plugin", skills: ["sentry-instrument"] },
    ],
    isAvailable: (ctx) => ctx.useSentry,
  },
  triggerDev: {
    sources: [{ source: "triggerdotdev/skills", skills: ["trigger-tasks"] }],
    isAvailable: (ctx) => ctx.useTriggerDev,
  },
  cloudflare: {
    sources: [
      {
        source: "cloudflare/skills",
        skills: [
          "frameworks-on-cloudflare",
          "workers-best-practices",
          "wrangler",
        ],
      },
    ],
    isAvailable: (ctx) => ctx.useCloudflare,
  },
  netlify: {
    sources: [
      {
        source: "netlify/context-and-tools",
        skills: ["netlify-frameworks", "netlify-deploy", "netlify-config"],
      },
    ],
    isAvailable: (ctx) => ctx.useNetlify,
  },
  vercel: {
    sources: [
      { source: "vercel/vercel", skills: ["vercel-cli"] },
      { source: "vercel-labs/agent-skills", skills: ["deploy-to-vercel"] },
    ],
    isAvailable: (ctx) => ctx.deployHost === "vercel",
  },
  reactBestPractices: {
    sources: [
      {
        source: "vercel-labs/agent-skills",
        skills: ["vercel-react-best-practices", "vercel-composition-patterns"],
      },
    ],
  },
  webDesignGuidelines: {
    sources: [
      { source: "vercel-labs/agent-skills", skills: ["web-design-guidelines"] },
    ],
  },
  webQuality: {
    sources: [
      {
        source: "addyosmani/web-quality-skills",
        // The skills link to each other: install the whole set.
        skills: [
          "web-quality-audit",
          "performance",
          "core-web-vitals",
          "accessibility",
          "seo",
          "best-practices",
        ],
      },
    ],
  },
  frontendDesign: {
    sources: [{ source: "anthropics/skills", skills: ["frontend-design"] }],
  },
  agentBrowser: {
    sources: [
      { source: "vercel-labs/agent-browser", skills: ["agent-browser"] },
    ],
  },
  writingForAgents: {
    sources: [{ source: "mattpocock/skills", skills: ["writing-for-agents"] }],
  },
};

/**
 * The selected skills that fit the project. The prompt disables library skills whose
 * library wasn't chosen, but values passed as CLI flags skip the prompt.
 */
export function resolveAgentSkills(ctx: AgentSkillContext): AgentSkill[] {
  return ctx.agentSkills.filter(
    (skill) => AGENT_SKILLS[skill].isAvailable?.(ctx) ?? true,
  );
}

/** Groups the skills by repository, so each one is downloaded once. */
export function getSkillSources(skills: AgentSkill[]): SkillSource[] {
  const bySource = new Map<string, Set<string>>();
  for (const skill of skills) {
    for (const { source, skills: names } of AGENT_SKILLS[skill].sources) {
      const set = bySource.get(source) ?? new Set();
      for (const name of names) set.add(name);
      bySource.set(source, set);
    }
  }
  return [...bySource].map(([source, names]) => ({
    source,
    skills: [...names],
  }));
}

function getRunner(pkgManager: PackageManager): [string, string[]] {
  switch (pkgManager) {
    case "npm":
      return ["npx", ["-y", SKILLS_CLI]];
    case "pnpm":
      return ["pnpm", ["dlx", SKILLS_CLI]];
    case "yarn":
      return ["yarn", ["dlx", SKILLS_CLI]];
    case "bun":
      return ["bunx", [SKILLS_CLI]];
  }
}

export function getSkillsAddCommand(
  pkgManager: PackageManager,
  { source, skills }: SkillSource,
): [string, string[]] {
  const [command, runnerArgs] = getRunner(pkgManager);
  return [
    command,
    [
      ...runnerArgs,
      "add",
      source,
      ...skills.flatMap((skill) => ["--skill", skill]),
      ...AGENTS.flatMap((agent) => ["-a", agent]),
      "-y",
    ],
  ];
}

/**
 * Installs the skills with the `skills` CLI, which records them in `skills-lock.json`.
 * A failure (offline, renamed skill) only warns: returns the commands to run again.
 */
export async function installAgentSkills(
  projectDir: string,
  pkgManager: PackageManager,
  skills: AgentSkill[],
): Promise<string[]> {
  const failed: string[] = [];
  for (const skillSource of getSkillSources(skills)) {
    const [command, args] = getSkillsAddCommand(pkgManager, skillSource);
    const commandLine = [command, ...args].join(" ");
    spinner.start(`Installing agent skills from ${skillSource.source}...`);
    let exitCode: number | undefined;
    try {
      ({ exitCode } = await x(command, args, {
        nodeOptions: { cwd: projectDir },
      }));
    } catch {
      // tinyexec throws when the runner itself is missing, instead of exiting non-zero.
      exitCode = 1;
    }
    if (exitCode === 0) {
      spinner.stop(
        colorize(
          "success",
          `Installed agent skills from ${skillSource.source}`,
        ),
      );
    } else {
      spinner.stop(
        colorize("warn", `Couldn't install skills from ${skillSource.source}`),
      );
      failed.push(commandLine);
    }
  }
  if (failed.length > 0) {
    logger.warn(
      "Some agent skills couldn't be installed. Run these commands later:",
    );
    for (const commandLine of failed) logger.warn(`  ${commandLine}`);
  }
  return failed;
}
