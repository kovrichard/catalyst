import type { ReactNode } from "react";
import { display, mono } from "@/components/landing/content/fonts";
import { CommandLine } from "@/components/landing/shared/command-line";
import { FamilyPanel } from "@/components/landing/shared/family/cut";
import { FamilySection } from "@/components/landing/shared/family/section";
import { InlineCode } from "@/components/landing/shared/inline-code";
import { cn } from "@/lib/utils";
import { ClosedLoopDemo } from "../demos/closed-loop-demo";
import { McpFlowDemo } from "../demos/mcp-flow-demo";
import { ReviewLoopDemo } from "../demos/review-loop-demo";
import { ShipLoopDemo } from "../demos/ship-loop-demo";
import type { TranscriptLine } from "../transcript";

function Closing({ children }: { children: ReactNode }) {
  return (
    <p
      className={cn(
        display.className,
        "max-w-md text-balance font-bold text-2xl tracking-tight"
      )}
    >
      {children}
    </p>
  );
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-muted-foreground">{children}</span>;
}

const TYPICAL_SESSION: TranscriptLine[] = [
  { kind: "you", text: 'Add a "last shipped" column to the projects table.' },
  { kind: "agent", text: "Done. Added the column, the query, and the UI. ✓" },
  { kind: "note", text: "you open the diff" },
  { kind: "miss", text: "projects-table.tsx imports prisma straight into a component" },
  { kind: "miss", text: "tsc: Property 'shippedAt' does not exist on type 'Project'" },
  { kind: "miss", text: "getLastShipped() now exists twice, one copy unused" },
  { kind: "you", text: "Components can't touch Prisma. And tsc is failing." },
  { kind: "agent", text: "You're right! Fixed. ✓" },
  { kind: "note", text: "it isn't. the query moved, and a copy stayed behind." },
];

export function ReviewLoop() {
  return (
    <FamilySection
      anchor="review-loop"
      label="a typical agent session"
      title={
        <>
          You aren't shipping faster.
          <br />
          <Muted>You're reviewing more code than you write.</Muted>
        </>
      }
      lead="Every turn ends with you reading a diff for mistakes a linter should have caught. By the next prompt, the agent has forgotten them."
      figure={
        <FamilyPanel caption="a typical agent session" tone="muted">
          <ReviewLoopDemo label="A typical agent session" lines={TYPICAL_SESSION} />
        </FamilyPanel>
      }
    >
      <Closing>
        <Muted>Same mistakes, every turn, and you catch them by hand.</Muted> Catalyst
        gives that job back to the agent.
      </Closing>
    </FamilySection>
  );
}

const CLOSED_SESSION: TranscriptLine[] = [
  { kind: "you", text: 'Add a "last shipped" column to the projects table.' },
  { kind: "agent", text: "Done. Added the column, the query, and the UI." },
  { kind: "note", text: "stop hook: 9 checks" },
  {
    kind: "miss",
    tool: "klint",
    text: "projects-table.tsx: Prisma belongs in the DAO. Add a function under src/lib/dao/ and call that instead.",
  },
  {
    kind: "miss",
    tool: "tsc",
    text: "Property 'shippedAt' does not exist on type 'Project'",
  },
  { kind: "miss", tool: "jscpd", text: "getLastShipped() duplicated across 2 files" },
  { kind: "note", text: "sent back to the agent, not to you" },
  {
    kind: "agent",
    text: "Moving the query to src/lib/dao/projects.ts, adding shippedAt to the Project model, removing the copy.",
  },
  { kind: "note", text: "stop hook: 9 checks" },
  {
    kind: "pass",
    checks: [
      "check",
      "type-check",
      "knip",
      "jscpd",
      "klint",
      "madge",
      "lf",
      "secretlint",
      "lock:check",
    ],
  },
  { kind: "note", text: "you open the diff. nothing to fix." },
];

export function ClosedLoop() {
  return (
    <FamilySection
      anchor="closed-loop"
      label="the same session with catalyst"
      tinted
      title={<>Your agent reviews itself now.</>}
      lead="Nine checks run the moment your agent stops. Any failure goes back to the agent with the reason attached. It fixes the code and runs again. You see the diff once everything is green."
      figure={
        <FamilyPanel caption="the same session with catalyst" tone="featured">
          <ClosedLoopDemo label="The same session with Catalyst" lines={CLOSED_SESSION} />
        </FamilyPanel>
      }
    >
      <Closing>Your review starts at working code.</Closing>
    </FamilySection>
  );
}

const DEPLOY_SESSION: TranscriptLine[] = [
  { kind: "you", text: "Ship it to stage." },
  { kind: "agent", text: "Pushed 4e1c9a2 to stage." },
  { kind: "note", text: "following the commit" },
  { kind: "pass", tool: "ci", checks: ["build", "test", "type-check"] },
  { kind: "pass", tool: "deploy", checks: ["stage finished, 4e1c9a2 is live"] },
  {
    kind: "pass",
    tool: "visual",
    checks: ['/projects renders the "last shipped" column'],
  },
  {
    kind: "agent",
    text: "Live on stage and checked. The PR into main is yours to open.",
  },
];

export function ShipLoop() {
  return (
    <FamilySection
      anchor="ship-loop"
      label="the agent following a deploy to stage"
      title={<>Finished code isn't finished until it runs.</>}
      lead="Push to stage and the agent follows the commit through CI and the deploy to the live URL. Then it opens the page and takes a screenshot. It never opens the PR into main. What reaches production is up to you."
      figure={
        <FamilyPanel caption="the agent following a deploy to stage" tone="featured">
          <ShipLoopDemo
            label="The agent following a deploy to stage"
            lines={DEPLOY_SESSION}
          />
        </FamilyPanel>
      }
    >
      <Closing>
        <Muted>The agent proves it works.</Muted> You decide where it goes.
      </Closing>
    </FamilySection>
  );
}

const CLIENTS = ["Claude Code", "Cursor", "OpenCode"];

const GATES = [
  { title: "API key", detail: "minted in your app's settings" },
  { title: "Rate limit", detail: "120 a minute per key, then 429" },
  { title: "User scope", detail: "rows filtered to the key's owner" },
  { title: "Allowlist", detail: "columns hidden unless listed" },
];

const MODELS = { title: "Your models", path: "src/lib/mcp/registry.ts" };

const MCP_CAPTION = "What an agent's request passes through";

export function McpServer() {
  return (
    <FamilySection
      anchor="mcp"
      label="mcp server"
      tinted
      title={<>Your next users won't open a browser.</>}
      lead={
        <>
          Every app will need an MCP server. Catalyst ships one at{" "}
          <InlineCode>/api/mcp</InlineCode> with the hard parts built in. Users mint API
          keys in settings, and each key gets its own rate limit. Every query is scoped to
          the key's owner, and nothing is exposed unless you list it. It starts read-only.
          Adding write access is your call.
        </>
      }
    >
      <FamilyPanel caption={MCP_CAPTION} tone="featured">
        <div className="py-2 sm:px-12 sm:py-4">
          <McpFlowDemo
            label={MCP_CAPTION}
            clients={CLIENTS}
            gates={GATES}
            models={MODELS}
          />
        </div>
      </FamilyPanel>
      <Closing>
        <Muted>Read-only today, read-write when you're ready.</Muted> The plumbing is
        already there.
      </Closing>
    </FamilySection>
  );
}

const REMOVABLE = [
  { name: "Auth", removed: false },
  { name: "Database", removed: false },
  { name: "Stripe", removed: true },
  { name: "Email", removed: false },
  { name: "Storage", removed: true },
  { name: "Redis", removed: true },
  { name: "tRPC", removed: false },
  { name: "MCP", removed: false },
];

const CORE = ["Next.js", "Tailwind", "shadcn/ui", "Biome", "Bun"];

function FeatureList() {
  return (
    <FamilyPanel caption="after bun run configure" tone="featured">
      <div className="flex flex-col gap-8 p-6 sm:p-12">
        <ul
          className={cn(
            display.className,
            "fam-display fam-h2 flex flex-wrap gap-x-8 gap-y-2"
          )}
        >
          {REMOVABLE.map(({ name, removed }) => (
            <li key={name}>
              {removed ? (
                <del className="text-muted-foreground/50 decoration-2">{name}</del>
              ) : (
                name
              )}
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t pt-6 text-muted-foreground text-sm">
          Always there:
          {CORE.map((item, i) => (
            <span key={item} className={cn(mono.className, "text-foreground/80")}>
              {item}
              {i < CORE.length - 1 ? (
                <span aria-hidden="true" className="pl-4 text-muted-foreground/50">
                  ·
                </span>
              ) : null}
            </span>
          ))}
        </p>
      </div>
    </FamilyPanel>
  );
}

export function LeanStart() {
  return (
    <FamilySection
      anchor="lean-start"
      label="lean start"
      title={
        <>
          A head start you have to dig out of
          <br />
          <Muted>is not a head start.</Muted>
        </>
      }
      lead={
        <>
          Every feature you don't need is code you read, maintain and work around, and
          your agent reads it too. So most teams tear the boilerplate apart or start over.
          Catalyst ships with everything wired up, and{" "}
          <InlineCode>bun run configure</InlineCode> removes what you don't need. A lint
          rule keeps features independent, so removing one never breaks another.
        </>
      }
    >
      <div className="max-w-md">
        <CommandLine command="bun run configure" />
      </div>
      <FeatureList />
      <Closing>
        <Muted>Start with everything.</Muted> Ship only what you use.
      </Closing>
    </FamilySection>
  );
}
