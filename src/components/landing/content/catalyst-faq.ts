export const FAQ = [
  {
    question: "What is Catalyst?",
    answer:
      "Catalyst is a Next.js starter kit for building products with AI coding agents. Auth, payments, email and an MCP server come wired in, and nine checks run every time your coding agent stops.",
  },
  {
    question: "Which checks run when the agent stops?",
    answer:
      "Biome, TypeScript, knip, jscpd, klint, madge, line endings, secretlint and a lockfile sync check. Any failure goes back to the agent with the reason attached. It fixes the code and runs again, and you see the diff once everything is green.",
  },
  {
    question: "Which coding agents does it work with?",
    answer:
      "Catalyst ships its AGENTS.md, hooks and skills for Claude Code, Cursor, Codex and opencode.",
  },
  {
    question: "Can I remove the parts I don't need?",
    answer:
      "Yes. Catalyst ships with everything wired up, and `bun run configure` removes what you don't need.",
  },
  {
    question: "What does the MCP server do?",
    answer:
      "It answers at `/api/mcp`. Users mint API keys in settings, and each key gets its own rate limit. Every query is scoped to the key's owner, and nothing is exposed unless you list it. It starts read-only; adding write access is your call.",
  },
  {
    question: "Can I use it in a commercial product?",
    answer:
      "Catalyst has no licence file yet, so default copyright applies. Email yes@konvert7.com before you build a product on it.",
  },
];
