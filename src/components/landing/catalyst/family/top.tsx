import { catalyst } from "@/components/landing/content/catalyst";
import { CommandLine } from "@/components/landing/shared/command-line";
import { FamilyStats } from "@/components/landing/shared/family/blocks";
import { FamilyHero } from "@/components/landing/shared/family/chrome";
import { CutButton } from "@/components/landing/shared/family/cut";
import { lastCommitStats } from "@/components/landing/shared/proof-stats";
import { HookDemo } from "./hook-demo";

export async function CatalystHero() {
  const stats = await lastCommitStats();

  return (
    <FamilyHero
      title={
        <>
          Build your product.
          <br />
          <span className="product-text">Not your setup.</span>
        </>
      }
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <CutButton href={catalyst.repo} external>
            Clone the repo
          </CutButton>
        </div>
      }
      lead="Catalyst is a Next.js starter kit for building with AI coding agents. Every starter kit hands you auth and payments. This one also hands your agent the rules that keep them intact."
      aside={
        <>
          <CommandLine command={catalyst.install} copyable />
          <FamilyStats stats={stats} />
        </>
      }
      demo={<HookDemo />}
    />
  );
}
