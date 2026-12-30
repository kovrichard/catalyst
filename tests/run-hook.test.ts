import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RUNNER = join(import.meta.dir, "..", ".agents", "hooks", "run-hook.ts");

function runHookOnMissingFile() {
  return spawnSync("bun", [RUNNER, "cat", "missing.json"], {
    cwd: tmpdir(),
    encoding: "utf8",
  });
}

test("a check that fails with 'No such file' still blocks the agent", () => {
  const hook = runHookOnMissingFile();

  expect(hook.status).toBe(2);
  expect(hook.stderr).toContain("No such file");
  expect(hook.stdout.trim()).not.toBe("");
});
