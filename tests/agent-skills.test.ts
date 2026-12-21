import { describe, expect, it } from "vitest";
import {
  type AgentSkillContext,
  getSkillsAddCommand,
  getSkillSources,
  resolveAgentSkills,
} from "../hooks/helpers/agentSkills";
import { toList } from "../hooks/utils/coerce";

const ctx = (overrides: Partial<AgentSkillContext>): AgentSkillContext => ({
  authProvider: "none",
  deployHost: "none",
  useNetlify: false,
  usePrisma: false,
  useShadcn: false,
  useSentry: false,
  useTriggerDev: false,
  useCloudflare: false,
  agentSkills: [],
  ...overrides,
});

describe("agent skills", () => {
  it("parses the rendered multiselect", () => {
    expect(toList("none")).toEqual([]);
    expect(toList("")).toEqual([]);
    expect(toList("prisma,shadcn")).toEqual(["prisma", "shadcn"]);
  });

  it("keeps only the library skills that fit the project", () => {
    expect(
      resolveAgentSkills(
        ctx({
          usePrisma: true,
          agentSkills: ["prisma", "clerk", "cloudflare", "webQuality"],
        }),
      ),
    ).toEqual(["prisma", "webQuality"]);
    expect(
      resolveAgentSkills(
        ctx({ deployHost: "vercel", agentSkills: ["netlify", "vercel"] }),
      ),
    ).toEqual(["vercel"]);
  });

  it("downloads each repository once", () => {
    const sources = getSkillSources([
      "reactBestPractices",
      "webDesignGuidelines",
    ]);
    expect(sources).toEqual([
      {
        source: "vercel-labs/agent-skills",
        skills: [
          "vercel-react-best-practices",
          "vercel-composition-patterns",
          "web-design-guidelines",
        ],
      },
    ]);
  });

  it("builds a non-interactive command for the package manager", () => {
    const [source] = getSkillSources(["shadcn"]);
    expect(source).toBeDefined();
    if (!source) return;
    expect(getSkillsAddCommand("pnpm", source)).toEqual([
      "pnpm",
      [
        "dlx",
        "skills@1.9.0",
        "add",
        "shadcn-ui/ui",
        "--skill",
        "shadcn",
        "-a",
        "universal",
        "-a",
        "claude-code",
        "-y",
      ],
    ]);
  });
});
