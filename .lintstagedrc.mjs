const commit = process.env.LINT_STAGE === "commit";
const githubActions = Boolean(process.env.GITHUB_ACTIONS);

const gates = [
  githubActions ? "check --reporter=github" : "check",
  "type-check",
  "knip",
  "jscpd",
  // 2026-12-01: klint reports PR annotations in CI and counts agent runs as hook runs
  commit ? (githubActions ? "klint:github" : "klint") : "klint:hook",
  "madge",
  "lf",
  "secretlint",
  "lock:check",
];

const run = (script) => () => `bun run ${script}`;

export default {
  "*": gates.map(run),
};
