import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { emptyDir, remove } from "dkcutter/utils";
import { x } from "tinyexec";
import { afterAll, beforeAll, it as vitestIt } from "vitest";
import {
  INVALID_SLUGS,
  SUPPORTED_COMBINATIONS,
  UNSUPPORTED_COMBINATIONS,
} from "./constants";
import {
  type Combination,
  buildFilesList,
  checkPaths,
  constructArgs,
} from "./utils";

// Keep the output inside the repository: without installed dependencies, the
// generated projects' lint resolves its packages from the root `node_modules`.
const TEST_OUTPUT = resolve(".test");

const isWindows = process.platform === "win32";
const TIMEOUT = isWindows ? 300_000 : 150_000;

beforeAll(async () => {
  await emptyDir(TEST_OUTPUT);
});
afterAll(async () => {
  await remove(TEST_OUTPUT);
}, TIMEOUT);

// Generation must not download agent skills: the combinations only check their rendering.
process.env.SKIP_AGENT_SKILLS = "true";

const it = vitestIt.extend<{
  supportedOptions: string[];
  unsupportedOptions: string[];
  invalidSlugs: string[];
}>({
  supportedOptions: [],
  unsupportedOptions: [],
  invalidSlugs: [],
});

function runProjectTest(combination: Combination) {
  const runTypeCheck = process.env.RUN_TYPE_CHECK === "true";
  const { args, testName, slug } = constructArgs(
    combination,
    runTypeCheck ? "eslintTypeInfo" : undefined,
  );
  it.concurrent(
    testName,
    async ({ expect, supportedOptions }) => {
      const target = resolve(TEST_OUTPUT, slug);

      // Generate the project
      await x("bun", ["run", "generate", "-o", TEST_OUTPUT, ...args, "-y"], {
        nodeOptions: { cwd: TEST_OUTPUT },
      });

      // Check that the project was generated
      const paths = await buildFilesList(target);
      await checkPaths(paths);

      if (runTypeCheck) {
        // Give the project its own git repository, as a real generation does
        // by default. Inside the git-ignored `.test/` folder without one,
        // Tailwind's automatic source detection scans far too many files and
        // builds take minutes instead of seconds.
        await x("git", ["init", "--quiet"], {
          nodeOptions: { cwd: target },
          throwOnError: true,
        });

        // Install dependencies. The project's `postinstall` generates the route tree and other
        // types, so run it explicitly: a user config with `ignore-scripts` would skip it.
        await x("bun", ["install", "--ignore-scripts"], {
          nodeOptions: { cwd: target },
          throwOnError: true,
        });
        await x("bun", ["run", "postinstall"], {
          nodeOptions: { cwd: target },
          throwOnError: true,
        });

        // Build the projects with authentication, except with Sentry, whose build uploads source maps
        if ("authProvider" in combination && !slug.includes("sentry")) {
          const routeTreePath = resolve(target, "src", "routeTree.gen.ts");
          const generatedRouteTree = await readFile(routeTreePath, "utf-8");

          await x("bun", ["run", "build"], {
            nodeOptions: { cwd: target },
            throwOnError: true,
          });

          // `routeTreeFileFooter` (`tsr.config.json`) copies the footer Start's Vite plugin writes.
          // Clerk's projects have a `src/start.ts`, which changes it, and Better Auth's don't.
          expect(
            await readFile(routeTreePath, "utf-8"),
            "`generate-routes` and the build must write the same route tree",
          ).toBe(generatedRouteTree);
        }

        // Check types
        await x("bun", ["run", "typecheck"], {
          nodeOptions: { cwd: target, stdio: "inherit" },
          throwOnError: true,
        });
      }

      // Check that the project is linted
      const getWarnings = process.env.GET_WARNINGS === "true";
      await x(
        "bun",
        ["run", "lint", ...(getWarnings ? ["--max-warnings", "0"] : [])],
        { nodeOptions: { cwd: target, stdio: "inherit" }, throwOnError: true },
      );

      supportedOptions.push(slug);
    },
    TIMEOUT,
  );
}

function runUnsupportedOptionsTest(
  combination: Combination,
  testOption: "slug" | "options" = "options",
) {
  const { args, testName, slug } = constructArgs(combination);
  it.concurrent(
    testName,
    async ({ expect, invalidSlugs, unsupportedOptions }) => {
      // Generate the project and check that it fails
      const { exitCode } = await x(
        "bun",
        ["run", "generate", "-o", TEST_OUTPUT, ...args, "-y"],
        { nodeOptions: { cwd: TEST_OUTPUT } },
      );
      expect(exitCode).toBe(1);
      if (exitCode !== 1) return;
      if (testOption === "slug") invalidSlugs.push(slug);
      if (testOption === "options") unsupportedOptions.push(slug);
    },
    30_000,
  );
}

for (const combination of SUPPORTED_COMBINATIONS) {
  runProjectTest(combination);
}
for (const combination of UNSUPPORTED_COMBINATIONS) {
  runUnsupportedOptionsTest(combination);
}
for (const slug of INVALID_SLUGS) {
  runUnsupportedOptionsTest({ projectSlug: slug }, "slug");
}

it("should have the same number of supported options", ({
  expect,
  supportedOptions,
}) => {
  expect(supportedOptions.length).toBe(SUPPORTED_COMBINATIONS.length);
});
it("should have the same number of unsupported options", ({
  expect,
  unsupportedOptions,
}) => {
  expect(unsupportedOptions.length).toBe(UNSUPPORTED_COMBINATIONS.length);
});
it("should have the same number of invalid slugs", ({
  expect,
  invalidSlugs,
}) => {
  expect(invalidSlugs.length).toBe(INVALID_SLUGS.length);
});
