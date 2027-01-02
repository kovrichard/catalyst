import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";

const FAILED_GATE = /^✖ bun run (\S+?):?(?: .*)?$/gm;
const SCRIPT = /^bun run (\S+)$/;

function mainCheckout(): string {
  const r = spawnSync("git", ["rev-parse", "--git-common-dir"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const gitFolder = r.status === 0 ? r.stdout.trim() : "";

  return basename(gitFolder) === ".git" ? dirname(resolve(gitFolder)) : process.cwd();
}

function failedGates(command: string, output: string): string[] {
  const named = Array.from(
    stripVTControlCharacters(output).matchAll(FAILED_GATE),
    ([, gate]) => gate
  );
  if (named.length > 0) {
    return [...new Set(named)];
  }
  return [command.match(SCRIPT)?.[1] ?? "unknown"];
}

function isMissingOrEmpty(path: string): boolean {
  return !statSync(path, { throwIfNoEntry: false })?.size;
}

function appendLines(checkout: string, lines: string): void {
  const folder = join(checkout, ".gates");
  mkdirSync(folder, { recursive: true, mode: 0o700 });

  const ignoreFile = join(folder, ".gitignore");
  if (isMissingOrEmpty(ignoreFile)) {
    writeFileSync(ignoreFile, "*\n", { mode: 0o600 });
  }
  appendFileSync(join(folder, "failures.jsonl"), lines, { mode: 0o600 });
}

function succeeds(action: () => void): boolean {
  try {
    action();
    return true;
  } catch {
    return false;
  }
}

export function recordGateFailures(command: string, output: string): void {
  const time = new Date().toISOString();
  const lines = failedGates(command, output)
    .map((gate) => `${JSON.stringify({ time, gate })}\n`)
    .join("");

  if (!succeeds(() => appendLines(mainCheckout(), lines))) {
    succeeds(() => appendLines(process.cwd(), lines));
  }
}
