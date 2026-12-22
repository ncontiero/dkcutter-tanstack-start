import type {
  AgentSkill,
  AuthProvider,
  AutomatedDepsUpdater,
  ContextProps,
  DeployHost,
  FormLibrary,
  Orm,
  PackageManager,
} from "./utils/types";
import path from "node:path";
import { getPackageInfo, logger, remove } from "dkcutter/utils";
import { installAgentSkills, resolveAgentSkills } from "./helpers/agentSkills";
import { initializeGit, stageAndCommit } from "./helpers/git";
import { installDependencies } from "./helpers/installDependencies";
import { logNextSteps } from "./helpers/logNextSteps";
import { toBoolean, toList } from "./utils/coerce";
import { appendToGitignore } from "./utils/files";
import { getPkgManagerVersion } from "./utils/getPkgManagerVersion";
import { setFlag } from "./utils/setFlag";
import { updatePackageJson } from "./utils/updatePackageJson";

const TEMPLATE_REPO = "ncontiero/dkcutter-tanstack-start";
const CTX: ContextProps = {
  default: toBoolean("{{ dkcutter.default }}"),
  projectSlug: "{{ dkcutter.projectSlug }}",
  pkgManager: "{{ dkcutter.pkgManager }}" as PackageManager,
  authProvider: "{{ dkcutter.authProvider }}" as AuthProvider,
  orm: "{{ dkcutter.orm }}" as Orm,
  formLibrary: "{{ dkcutter.formLibrary }}" as FormLibrary,
  useHusky: toBoolean("{{ dkcutter.useHusky }}"),
  useLintStaged: toBoolean("{{ dkcutter.useLintStaged }}"),
  useNanoStaged: toBoolean("{{ dkcutter.useNanoStaged }}"),
  useCommitlint: toBoolean("{{ dkcutter.useCommitlint }}"),
  useReactCompiler: toBoolean("{{ dkcutter.useReactCompiler }}"),
  useReactHookForm: toBoolean("{{ dkcutter.useReactHookForm }}"),
  useTanstackForm: toBoolean("{{ dkcutter.useTanstackForm }}"),
  useParaglideJs: toBoolean("{{ dkcutter.useParaglideJs }}"),
  useSentry: toBoolean("{{ dkcutter.useSentry }}"),
  useEslintWithType: toBoolean("{{ dkcutter.useEslintWithType }}"),
  usePrisma: toBoolean("{{ dkcutter.usePrisma }}"),
  useDrizzle: toBoolean("{{ dkcutter.useDrizzle }}"),
  useDatabase: toBoolean("{{ dkcutter.useDatabase }}"),
  useTriggerDev: toBoolean("{{ dkcutter.useTriggerDev }}"),
  useTanstackQuery: toBoolean("{{ dkcutter.useTanstackQuery }}"),
  useShadcn: toBoolean("{{ dkcutter.useShadcn }}"),
  useTailwindTypography: toBoolean("{{ dkcutter.useTailwindTypography }}"),
  useUnpic: toBoolean("{{ dkcutter.useUnpic }}"),
  useServerComponents: toBoolean("{{ dkcutter.useServerComponents }}"),
  useDockerCompose: toBoolean("{{ dkcutter.useDockerCompose }}"),
  automatedDepsUpdater:
    "{{ dkcutter.automatedDepsUpdater }}" as AutomatedDepsUpdater,
  deployHost: "{{ dkcutter.deployHost }}" as DeployHost,
  agentSkills: toList<AgentSkill>("{{ dkcutter.agentSkills }}"),
  useCloudflare: toBoolean("{{ dkcutter.useCloudflare }}"),
  useNetlify: toBoolean("{{ dkcutter.useNetlify }}"),
  // useNitro = deployHost in ["nitro", "vercel"]
  useNitro: toBoolean("{{ dkcutter.useNitro }}"),
  installDependencies: toBoolean("{{ dkcutter.installDependencies }}"),
  initializeGit: toBoolean("{{ dkcutter.initializeGit }}"),
};

async function setBetterAuthSecretKey(filePath: string) {
  return setFlag({ filePath, flag: "!!!SET BETTER_AUTH_SECRET!!!" });
}

async function setFlagsInEnvs() {
  const envPath = path.join(".env.local");
  const exampleEnvPath = path.join(".env.example");

  await setBetterAuthSecretKey(envPath);
  await setBetterAuthSecretKey(exampleEnvPath);
}

async function main() {
  const projectDir = path.resolve(".");
  const srcFolder = path.join(projectDir, "src");
  const routesFolder = path.join(srcFolder, "routes");
  const libFolder = path.join(srcFolder, "lib");

  const { packageJson } = await getPackageInfo(projectDir);

  const REMOVE_DEPS: string[] = [];
  const REMOVE_DEV_DEPS: string[] = [];
  const SCRIPTS = packageJson.scripts || {};
  const FILES_TO_REMOVE: string[] = [];

  await setFlagsInEnvs();

  const gitignorePath = path.join(projectDir, ".gitignore");
  await appendToGitignore(
    gitignorePath,
    "\n# local env files\n.env\n.env.*\n!.env.example\n",
  );

  const pkgVersion = await getPkgManagerVersion(CTX.pkgManager);
  if (pkgVersion) {
    await updatePackageJson({
      projectDir,
      modifyKey: { packageManager: pkgVersion },
    });
  } else {
    await updatePackageJson({ projectDir, keys: ["packageManager"] });
  }

  const npmrcFiles = ".npmrc";
  const yarnFiles = ".yarnrc.yml";
  const pnpmFiles = "pnpm-workspace.yaml";
  const bunFiles = "bunfig.toml";
  switch (CTX.pkgManager) {
    case "npm":
      FILES_TO_REMOVE.push(yarnFiles, pnpmFiles, bunFiles);
      // `.npmrc` sets `strict-allow-scripts`: a dependency with install scripts that isn't listed
      // here fails the install. Keep it in sync with `allowBuilds` in `pnpm-workspace.yaml`.
      await updatePackageJson({
        projectDir,
        modifyKey: {
          allowScripts: {
            ...(CTX.useTriggerDev && { "@depot/cli": true }),
            ...(CTX.usePrisma && { "@prisma/engines": true }),
            ...((CTX.useTriggerDev ||
              CTX.useDatabase ||
              CTX.useCloudflare ||
              CTX.useNetlify) && { esbuild: true }),
            // macOS only: its package already ships the compiled binary.
            fsevents: false,
            ...(CTX.usePrisma && { prisma: true }),
            ...(CTX.useCloudflare && { workerd: true }),
          },
        },
      });
      break;
    case "bun":
      FILES_TO_REMOVE.push(npmrcFiles, yarnFiles, pnpmFiles);
      break;
    case "yarn":
      FILES_TO_REMOVE.push(npmrcFiles, pnpmFiles, bunFiles);
      break;
    case "pnpm":
      FILES_TO_REMOVE.push(npmrcFiles, yarnFiles, bunFiles);
      break;
  }

  const authComponentsFolder = path.join(srcFolder, "components", "auth");
  const removeClerk = () => {
    REMOVE_DEPS.push("@clerk/tanstack-react-start");
  };
  const removeBetterAuth = () => {
    REMOVE_DEPS.push(
      "@better-auth/drizzle-adapter",
      "@better-auth/prisma-adapter",
      "better-auth",
    );
    FILES_TO_REMOVE.push(
      path.join(libFolder, "auth"),
      path.join(routesFolder, "api"),
      path.join(routesFolder, "sign-in.tsx"),
      path.join(routesFolder, "sign-up.tsx"),
      path.join(authComponentsFolder, "auth-form.tsx"),
    );
  };

  if (CTX.authProvider === "clerk") {
    removeBetterAuth();
  } else if (CTX.authProvider === "betterAuth") {
    removeClerk();
  } else {
    removeBetterAuth();
    removeClerk();
    FILES_TO_REMOVE.push(authComponentsFolder);
  }

  if (!CTX.useHusky && !CTX.useLintStaged && !CTX.useNanoStaged) {
    REMOVE_DEV_DEPS.push("husky");
    FILES_TO_REMOVE.push(path.join(projectDir, ".husky"));
    delete SCRIPTS.prepare;
  } else if (CTX.useLintStaged || CTX.useNanoStaged) {
    logger.warn(
      "Husky is required for lint-staged or nano-staged. It will be installed.",
    );
  }

  const removeLintStaged = () => {
    REMOVE_DEV_DEPS.push("lint-staged");
  };
  if (!CTX.useLintStaged) {
    removeLintStaged();
    await updatePackageJson({ projectDir, keys: ["lint-staged"] });
  }

  if (!CTX.useNanoStaged) {
    REMOVE_DEV_DEPS.push("nano-staged");
  }

  if (CTX.useLintStaged && CTX.useNanoStaged) {
    removeLintStaged();
    logger.warn(
      "You have selected both lint-staged and nano-staged. nano-staged will be used for the pre-commit script.",
    );
  }
  if (!CTX.useLintStaged && !CTX.useNanoStaged) {
    delete SCRIPTS["pre-commit"];
    FILES_TO_REMOVE.push(path.join(projectDir, ".husky", "pre-commit"));
  }

  if (!CTX.useCommitlint) {
    REMOVE_DEV_DEPS.push("@commitlint/cli", "@commitlint/config-conventional");
    FILES_TO_REMOVE.push(
      path.join(projectDir, ".commitlintrc.json"),
      path.join(projectDir, ".husky", "commit-msg"),
    );
    delete SCRIPTS["commit-msg"];
  }

  if (!CTX.useReactCompiler) {
    REMOVE_DEV_DEPS.push(
      "@rolldown/plugin-babel",
      "babel-plugin-react-compiler",
    );
  }

  if (!CTX.useReactHookForm) {
    REMOVE_DEPS.push("@hookform/resolvers", "react-hook-form");
  }

  if (!CTX.useTanstackForm) {
    REMOVE_DEPS.push("@tanstack/react-form");
    FILES_TO_REMOVE.push(
      path.join(srcFolder, "hooks"),
      path.join(srcFolder, "components", "form.tsx"),
    );
  }

  if (CTX.useParaglideJs) {
    SCRIPTS.postinstall = `${SCRIPTS.postinstall} && ${CTX.pkgManager} run paraglide:compile`;
  } else {
    REMOVE_DEPS.push("@inlang/paraglide-js-react");
    REMOVE_DEV_DEPS.push("@inlang/paraglide-js");
    FILES_TO_REMOVE.push(
      path.join(projectDir, "messages"),
      path.join(projectDir, "project.inlang"),
      path.join(srcFolder, "components", "locale-switcher.tsx"),
    );
    delete SCRIPTS["paraglide:compile"];
  }

  if (CTX.useSentry) {
    // Workers initialize Sentry in `src/worker.ts`, and Netlify imports `instrument.server.mjs` in
    // `src/server.ts`. The other hosts preload it with `--import` in development.
    const preloadInstrument = !CTX.useCloudflare && !CTX.useNetlify;
    SCRIPTS.build = `dotenv -e .env.local -- ${SCRIPTS.build}`;
    SCRIPTS.dev = `dotenv -e .env.local -- ${preloadInstrument ? 'cross-env NODE_OPTIONS="--import ./instrument.server.mjs" ' : ""}${SCRIPTS.dev}`;
    SCRIPTS.preview = `dotenv -e .env.local -- ${SCRIPTS.preview}`;
    if (!preloadInstrument) {
      REMOVE_DEV_DEPS.push("cross-env");
    }
    // In production, `sentryTanstackStart` bundles the file into Nitro's server, which loads it on
    // start. Without Nitro, it has to be shipped with the build and preloaded.
    if (preloadInstrument && !CTX.useNitro) {
      SCRIPTS.build = `${SCRIPTS.build} && shx cp instrument.server.mjs dist`;
    } else {
      REMOVE_DEV_DEPS.push("shx");
    }
    if (CTX.useCloudflare) {
      FILES_TO_REMOVE.push(path.join(projectDir, "instrument.server.mjs"));
    }
  } else {
    REMOVE_DEPS.push("@sentry/tanstackstart-react");
    REMOVE_DEV_DEPS.push("cross-env", "shx");
    FILES_TO_REMOVE.push(
      path.join(srcFolder, "client.tsx"),
      path.join(srcFolder, "instrument.client.ts"),
      path.join(projectDir, "instrument.server.mjs"),
    );
  }

  if (!CTX.useSentry || !CTX.useCloudflare) {
    REMOVE_DEPS.push("@sentry/cloudflare");
    FILES_TO_REMOVE.push(path.join(srcFolder, "worker.ts"));
  }

  if (CTX.authProvider !== "clerk" && !CTX.useSentry) {
    FILES_TO_REMOVE.push(path.join(srcFolder, "start.ts"));
  }
  if (!CTX.useParaglideJs && !CTX.useSentry) {
    FILES_TO_REMOVE.push(path.join(srcFolder, "server.ts"));
  }

  if (CTX.usePrisma) {
    const dbGenerate = `${CTX.pkgManager} run db:generate`;
    SCRIPTS.build = `${dbGenerate} && ${SCRIPTS.build}`;
    SCRIPTS.postinstall = `${SCRIPTS.postinstall} && ${dbGenerate}`;
  } else {
    REMOVE_DEPS.push(
      "@better-auth/prisma-adapter",
      "@prisma/adapter-pg",
      "@prisma/client",
    );
    REMOVE_DEV_DEPS.push("prisma");
    FILES_TO_REMOVE.push(
      path.join(projectDir, "prisma"),
      path.join(projectDir, "prisma.config.ts"),
      path.join(libFolder, "prisma.ts"),
    );
  }

  if (CTX.useDrizzle) {
    // The template's `db:*` scripts are Prisma's: point them at drizzle-kit instead.
    const seedRunner = CTX.pkgManager === "bun" ? "bun" : "tsx";
    SCRIPTS["db:generate"] = "dotenv -e .env.local -- drizzle-kit generate";
    SCRIPTS["db:migrate"] = "dotenv -e .env.local -- drizzle-kit migrate";
    SCRIPTS["db:push"] = "dotenv -e .env.local -- drizzle-kit push";
    SCRIPTS["db:studio"] = "dotenv -e .env.local -- drizzle-kit studio";
    SCRIPTS["db:seed"] =
      `dotenv -e .env.local -- ${seedRunner} src/lib/db/seed.ts`;
  } else {
    REMOVE_DEPS.push("@better-auth/drizzle-adapter", "drizzle-orm", "pg");
    REMOVE_DEV_DEPS.push("@types/pg", "drizzle-kit");
    FILES_TO_REMOVE.push(
      path.join(projectDir, "drizzle.config.ts"),
      path.join(libFolder, "db"),
    );
  }

  if (!CTX.useDatabase) {
    delete SCRIPTS["db:generate"];
    delete SCRIPTS["db:push"];
    delete SCRIPTS["db:migrate"];
    delete SCRIPTS["db:studio"];
    delete SCRIPTS["db:seed"];
  }

  // Bun runs the TypeScript seed script itself.
  if (!CTX.useDatabase || CTX.pkgManager === "bun") {
    REMOVE_DEV_DEPS.push("tsx");
  }

  if (!CTX.useSentry && !CTX.useDatabase) {
    REMOVE_DEV_DEPS.push("dotenv-cli");
  }

  if (CTX.useTriggerDev) {
    const newDevScript = `concurrently --kill-others --names "tanstack,trigger" --prefix-colors "red,green" "${SCRIPTS.dev}" "${CTX.pkgManager} run trigger:dev"`;
    SCRIPTS.dev = newDevScript;
  } else {
    REMOVE_DEPS.push("@trigger.dev/sdk");
    REMOVE_DEV_DEPS.push("@trigger.dev/build", "trigger.dev", "concurrently");
    FILES_TO_REMOVE.push(
      path.join(projectDir, "trigger.config.ts"),
      path.join(srcFolder, "trigger"),
    );
    delete SCRIPTS["trigger:dev"];
    delete SCRIPTS["trigger:deploy"];
  }

  if (!CTX.useTanstackQuery) {
    REMOVE_DEPS.push(
      "@tanstack/react-query",
      "@tanstack/react-router-ssr-query",
    );
    REMOVE_DEV_DEPS.push(
      "@tanstack/eslint-plugin-query",
      "@tanstack/react-query-devtools",
    );
  }

  if (!CTX.useShadcn) {
    REMOVE_DEPS.push("@base-ui/react", "class-variance-authority", "cn");
    REMOVE_DEV_DEPS.push("tw-animate-css", "shadcn");
    FILES_TO_REMOVE.push(
      path.join(projectDir, "components.json"),
      path.join(libFolder, "utils.ts"),
      path.join(srcFolder, "components", "ui"),
    );
  }

  if (!CTX.useTailwindTypography) {
    REMOVE_DEPS.push("@tailwindcss/typography");
  }

  if (!CTX.useUnpic) {
    REMOVE_DEPS.push("@unpic/react");
  }

  if (!CTX.useDatabase && CTX.authProvider !== "betterAuth" && !CTX.useShadcn) {
    FILES_TO_REMOVE.push(libFolder);
  }

  if (CTX.useServerComponents) {
    logger.warn(
      "Server components are experimental. See https://tanstack.com/start/latest/docs/framework/react/guide/server-components for more information.",
    );
  } else {
    REMOVE_DEV_DEPS.push("@vitejs/plugin-rsc");
  }

  if (!CTX.useDockerCompose) {
    FILES_TO_REMOVE.push(path.join(projectDir, "docker-compose.yml"));
  }

  const githubFolder = path.join(projectDir, ".github");
  const removeDependabot = () => {
    FILES_TO_REMOVE.push(path.join(githubFolder, "dependabot.yml"));
  };
  const removeRenovate = () => {
    FILES_TO_REMOVE.push(path.join(githubFolder, "renovate.json"));
  };

  if (CTX.automatedDepsUpdater === "renovate") {
    removeDependabot();
  } else if (CTX.automatedDepsUpdater === "dependabot") {
    removeRenovate();
  } else {
    removeDependabot();
    removeRenovate();
  }

  const removeCloudflare = () => {
    REMOVE_DEV_DEPS.push("@cloudflare/vite-plugin", "wrangler");
    FILES_TO_REMOVE.push(path.join(projectDir, "wrangler.jsonc"));
    delete SCRIPTS.deploy;
    delete SCRIPTS["cf-typegen"];
  };
  const removeNetlify = () => {
    REMOVE_DEV_DEPS.push("@netlify/vite-plugin-tanstack-start");
    FILES_TO_REMOVE.push(path.join(projectDir, "netlify.toml"));
  };
  const removeNitro = () => {
    REMOVE_DEPS.push("nitro");
    delete SCRIPTS.start;
  };

  if (CTX.deployHost === "cloudflare") {
    SCRIPTS.postinstall = `${SCRIPTS.postinstall} && ${CTX.pkgManager} run cf-typegen`;
    removeNetlify();
    removeNitro();
  } else if (CTX.deployHost === "netlify") {
    removeCloudflare();
    removeNitro();
  } else if (CTX.useNitro) {
    removeCloudflare();
    removeNetlify();
    if (CTX.deployHost === "vercel") {
      delete SCRIPTS.start;
    }
  } else {
    removeCloudflare();
    removeNetlify();
    removeNitro();
  }

  await updatePackageJson({
    projectDir,
    removeDeps: REMOVE_DEPS,
    removeDevDeps: REMOVE_DEV_DEPS,
    scripts: SCRIPTS,
  });

  for (const file of FILES_TO_REMOVE) {
    await remove(file);
  }

  let hasGitInitialized = false;
  if (CTX.initializeGit) {
    hasGitInitialized = await initializeGit(projectDir, CTX.default);
  }
  if (CTX.installDependencies) {
    await installDependencies(projectDir, CTX.pkgManager);
  }
  // Before the initial commit, so the skills and `skills-lock.json` are part of it.
  const agentSkills = resolveAgentSkills(CTX);
  // The test suite renders the skills options without downloading them.
  const skipAgentSkills = process.env.SKIP_AGENT_SKILLS === "true";
  const failedSkillCommands =
    agentSkills.length > 0 && !skipAgentSkills
      ? await installAgentSkills(projectDir, CTX.pkgManager, agentSkills)
      : [];
  if (CTX.initializeGit && hasGitInitialized) {
    await stageAndCommit(
      projectDir,
      `feat: initial commit from ${TEMPLATE_REPO}`,
    );
  }

  logNextSteps(CTX, hasGitInitialized, {
    failedSkillCommands,
    usesAgentBrowser: agentSkills.includes("agentBrowser"),
  });
}

main().catch((error) => {
  logger.error("An error occurred:");
  logger.error(error);
  process.exit(1);
});
