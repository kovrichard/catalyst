import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RUNNER = join(import.meta.dir, "..", ".agents", "hooks", "run-hook.ts");

const ISO_TIME = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/;

const LINT_STAGED_OUTPUT = `⋯ Running tasks for staged files…
      ⋯ bun run check
      ⋯ bun run knip
      ⋯ bun run klint:hook

✔ bun run check
✖ bun run knip
\u001b[31m✖ bun run klint:hook\u001b[39m

✖ Failed to run tasks for staged files!

✖ bun run knip:
$ knip
error: script "knip" exited with code 1

\u001b[31m✖ bun run klint:hook:\u001b[39m
$ klint --hook
error: script "klint:hook" exited with code 1
`;

const AGENT_FLAGS = [
  { agent: "claude", flags: [], stdout: "check failed\n" },
  { agent: "cursor", flags: ["--cursor"], stdout: "check failed\n" },
  { agent: "opencode", flags: ["--opencode"], stdout: "check failed\n" },
  { agent: "codex", flags: ["--codex"], stdout: "" },
];

let sandbox = "";
let repo = "";

function envOutsideAnyRepository() {
  return {
    ...process.env,
    GIT_DIR: undefined,
    GIT_INDEX_FILE: undefined,
    GIT_WORK_TREE: undefined,
    GIT_CEILING_DIRECTORIES: sandbox,
  };
}

function git(cwd: string, ...args: string[]): string {
  const identity = ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.hooksPath="];
  const r = spawnSync("git", [...identity, "-c", "commit.gpgsign=false", ...args], {
    cwd,
    encoding: "utf8",
    env: envOutsideAnyRepository(),
  });
  expect(r.stderr).not.toContain("fatal:");

  return r.stdout.trim();
}

function givenChangedRepo(path: string): string {
  mkdirSync(path);
  git(path, "init", "--quiet", "--initial-branch=trunk");
  writeFileSync(join(path, "tracked.txt"), "before\n");
  git(path, "add", ".");
  git(path, "commit", "--quiet", "--message=init");
  givenChange(path);

  return path;
}

function givenChange(checkout: string): void {
  writeFileSync(join(checkout, "tracked.txt"), "after\n");
}

function givenLinkedWorktree(): string {
  const worktree = join(sandbox, "linked");
  git(repo, "worktree", "add", "--quiet", "-b", "feature", worktree);
  givenChange(worktree);

  return worktree;
}

function givenPlainFolder(): string {
  const folder = join(sandbox, "plain");
  mkdirSync(folder);

  return folder;
}

function runHook(cwd: string, command: string, flags: string[] = []) {
  const hook = join(sandbox, "hook.ts");
  writeFileSync(
    hook,
    `import { runHook } from ${JSON.stringify(RUNNER)};
process.exit(runHook([${JSON.stringify(command)}]));`
  );

  return spawnSync("bun", [hook, ...flags], {
    cwd,
    encoding: "utf8",
    env: envOutsideAnyRepository(),
  });
}

function recordsIn(checkout: string) {
  const lines = readFileSync(join(checkout, ".gates", "failures.jsonl"), "utf8").split(
    "\n"
  );
  expect(lines.pop()).toBe("");

  return lines.map((line) => JSON.parse(line));
}

beforeEach(() => {
  sandbox = realpathSync(mkdtempSync(join(tmpdir(), "catalyst-gate-failures-")));
  repo = givenChangedRepo(join(sandbox, "repo"));
});

afterEach(() => {
  rmSync(sandbox, { recursive: true, force: true });
});

describe("what gets recorded", () => {
  test("each failed gate adds a line with its name and the time, nothing else", () => {
    writeFileSync(join(repo, "lint-staged.txt"), LINT_STAGED_OUTPUT);

    runHook(repo, "cat lint-staged.txt; exit 1");

    const time = expect.stringMatching(ISO_TIME);
    expect(recordsIn(repo)).toEqual([
      { time, gate: "knip" },
      { time, gate: "klint:hook" },
    ]);
  });

  test("every further failure adds its lines", () => {
    runHook(repo, "exit 1");
    runHook(repo, "exit 2");

    expect(recordsIn(repo)).toHaveLength(2);
  });

  test("a script that names no failed gate counts under its own name", () => {
    runHook(repo, "bun run no-such-script");

    expect(recordsIn(repo)[0].gate).toBe("no-such-script");
  });

  test("any other command counts as unknown, so its text is not stored", () => {
    runHook(repo, "echo private; exit 1");

    expect(recordsIn(repo)[0].gate).toBe("unknown");
  });

  test("a passing run leaves no folder", () => {
    expect(runHook(repo, "echo fine").status).toBe(0);
    expect(existsSync(join(repo, ".gates"))).toBe(false);
  });

  test("a run skipped on a clean worktree leaves no folder", () => {
    git(repo, "checkout", "--quiet", "tracked.txt");

    expect(runHook(repo, "exit 1").status).toBe(0);
    expect(existsSync(join(repo, ".gates"))).toBe(false);
  });
});

describe("where it is recorded", () => {
  test("git does not see the folder", () => {
    const before = git(repo, "status", "--porcelain");

    runHook(repo, "exit 1");

    expect(existsSync(join(repo, ".gates"))).toBe(true);
    expect(git(repo, "status", "--porcelain", "--untracked-files=all")).toBe(before);
  });

  test("only the owner can read it, even with an open umask", () => {
    const previousUmask = process.umask(0);
    runHook(repo, "exit 1");
    process.umask(previousUmask);

    const mode = (path: string) => statSync(join(repo, path)).mode % 0o1000;
    expect(mode(".gates")).toBe(0o700);
    expect(mode(".gates/failures.jsonl")).toBe(0o600);
  });

  test("a subfolder writes to the top of the checkout", () => {
    const subfolder = join(repo, "deep");
    mkdirSync(subfolder);

    runHook(subfolder, "exit 1");

    expect(recordsIn(repo)).toHaveLength(1);
    expect(existsSync(join(subfolder, ".gates"))).toBe(false);
  });

  test("a linked worktree writes to the main checkout", () => {
    const worktree = givenLinkedWorktree();

    runHook(worktree, "exit 1");

    expect(recordsIn(repo)).toHaveLength(1);
    expect(existsSync(join(worktree, ".gates"))).toBe(false);
  });

  test("a linked worktree keeps the record when the main checkout refuses it", () => {
    const worktree = givenLinkedWorktree();
    writeFileSync(join(repo, ".gates"), "in the way");

    runHook(worktree, "exit 1");

    expect(recordsIn(worktree)).toHaveLength(1);
  });

  test("without git the current folder is used", () => {
    const folder = givenPlainFolder();

    runHook(folder, "exit 1");

    expect(recordsIn(folder)).toHaveLength(1);
  });
});

describe("what the agent sees", () => {
  test("a check that fails with 'No such file' still blocks the agent", () => {
    const hook = runHook(repo, "cat missing.json");

    expect(hook.status).toBe(2);
    expect(hook.stderr).toContain("No such file");
    expect(hook.stdout.trim()).not.toBe("");
  });

  test.each(AGENT_FLAGS)("$agent gets the same answer, recorded or not", (expected) => {
    const answer = { status: 2, stdout: expected.stdout, stderr: "broken" };

    expect(runHook(repo, "echo broken; exit 1", expected.flags)).toMatchObject(answer);
    expect(recordsIn(repo)).toHaveLength(1);

    rmSync(join(repo, ".gates"), { recursive: true });
    writeFileSync(join(repo, ".gates"), "in the way");
    expect(runHook(repo, "echo broken; exit 1", expected.flags)).toMatchObject(answer);
  });
});

test("hooks that fail at the same moment all leave a whole line", async () => {
  const hooks = Array.from({ length: 12 }, () =>
    Bun.spawn(["bun", RUNNER, "exit 1"], {
      cwd: repo,
      env: envOutsideAnyRepository(),
      stdout: "ignore",
      stderr: "ignore",
    })
  );
  await Promise.all(hooks.map((hook) => hook.exited));

  expect(recordsIn(repo)).toHaveLength(12);
});
