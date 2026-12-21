import { ncontiero } from "@ncontiero/eslint-config";

export default ncontiero({
  // `.claude` and `.mcp.json` are local agent files, unreadable inside its sandbox.
  ignores: ["template", ".claude", ".mcp.json"],
  typescript: {
    tsconfigPath: "./tsconfig.json",
  },
});
