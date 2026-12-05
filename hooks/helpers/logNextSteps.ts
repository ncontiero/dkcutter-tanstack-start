import type { ContextProps } from "../utils/types";
import * as p from "@clack/prompts";
import { dim } from "ansis";

interface AgentSkillsStatus {
  /** `skills add` commands that failed during generation. */
  failedSkillCommands: string[];
  usesAgentBrowser: boolean;
}

export function logNextSteps(
  ctx: ContextProps,
  hasGitInitialized: boolean,
  { failedSkillCommands, usesAgentBrowser }: AgentSkillsStatus,
) {
  const {
    projectSlug,
    installDependencies,
    initializeGit,
    pkgManager,
    authProvider,
    usePrisma,
    useDrizzle,
  } = ctx;
  const commands = [`cd ${projectSlug}`];

  if (!installDependencies) {
    commands.push(`${pkgManager} install`);
  }
  if (!initializeGit || !hasGitInitialized) {
    commands.push("git init", "git add .", `git commit -m "initial commit"`);
  }

  // Better Auth needs its tables before the first sign-up.
  if (authProvider === "betterAuth" && usePrisma) {
    commands.push(
      `${pkgManager} run db:migrate ${pkgManager === "npm" ? "-- " : ""}--name init`,
    );
  } else if (authProvider === "betterAuth" && useDrizzle) {
    commands.push(
      `${pkgManager} run db:generate`,
      `${pkgManager} run db:migrate`,
    );
  }
  commands.push(...failedSkillCommands);
  // The Agent Browser skill drives a global CLI, which downloads its own Chrome.
  if (usesAgentBrowser) {
    commands.push("npm i -g agent-browser && agent-browser install");
  }
  commands.push(`${pkgManager} run dev`);

  p.note(commands.join("\n"), "Next steps", {
    format: (line: string) => dim(line),
  });
}
