import { ncontiero } from "@ncontiero/eslint-config";

export default ncontiero({
  // `.agents` and `.claude`: agent skills, installed and updated with the `skills` CLI.
  // `.claude` and `.mcp.json` also hold local files, unreadable inside Claude Code's sandbox.
  ignores: ["template", ".agents", ".claude", ".mcp.json"],
  typescript: {
    tsconfigPath: "./tsconfig.json",
  },
});
