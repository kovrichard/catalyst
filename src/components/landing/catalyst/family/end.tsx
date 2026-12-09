import Link from "next/link";
import type { ReactNode } from "react";
import { catalyst } from "@/components/landing/content/catalyst";
import { FAQ } from "@/components/landing/content/catalyst-faq";
import { CATALYST_LOCKUP } from "@/components/landing/content/catalyst-logo";
import { display } from "@/components/landing/content/fonts";
import { CommandLine } from "@/components/landing/shared/command-line";
import { FamilyCta, FamilyFaq } from "@/components/landing/shared/family/blocks";
import {
  FamilyFooter,
  FamilyHeader,
  FOOTER_LINK,
} from "@/components/landing/shared/family/chrome";
import { CutButton } from "@/components/landing/shared/family/cut";
import { InlineCode } from "@/components/landing/shared/inline-code";
import { cn } from "@/lib/utils";

const TAGLINE = "The Next.js starter for building with AI";

export function Faq() {
  return <FamilyFaq faq={FAQ} title={<>Before you clone it.</>} />;
}

export function FinalCta() {
  return (
    <FamilyCta>
      <h2 className={cn(display.className, "fam-display fam-h1")}>
        Now you're shipping faster.
        <br />
        <span className="product-text">For real this time.</span>
      </h2>
      <p className="fam-lead max-w-xl">
        Clone it, run <InlineCode>bun run configure</InlineCode>, and your agent checks
        its own work from the first prompt.
      </p>
      <div className="flex w-full flex-col items-start gap-4 sm:w-auto sm:flex-row sm:items-center">
        <CommandLine command={catalyst.install} copyable />
        <CutButton href={catalyst.repo} external>
          Clone the repo
        </CutButton>
      </div>
    </FamilyCta>
  );
}

export function CatalystHeader({ actions }: { actions: ReactNode }) {
  return (
    <FamilyHeader
      home={catalyst.path}
      logo={CATALYST_LOCKUP}
      tagline={TAGLINE}
      actions={actions}
    />
  );
}

export function CatalystFooter() {
  return (
    <FamilyFooter
      logo={CATALYST_LOCKUP}
      tagline={TAGLINE}
      links={
        <>
          {/* @catalyst:auth-start */}
          <Link href="/login" className={FOOTER_LINK}>
            Log in
          </Link>
          <Link href="/register" className={FOOTER_LINK}>
            Register
          </Link>
          {/* @catalyst:auth-end */}
          <Link href="/privacy-policy" className={FOOTER_LINK}>
            Privacy policy
          </Link>
        </>
      }
    />
  );
}
