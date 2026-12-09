import type { Metadata } from "next";
import { Faq, FinalCta } from "@/components/landing/catalyst/family/end";
import {
  ClosedLoop,
  LeanStart,
  McpServer,
  ReviewLoop,
  ShipLoop,
} from "@/components/landing/catalyst/family/story";
import { CatalystHero } from "@/components/landing/catalyst/family/top";
import { FAQ } from "@/components/landing/content/catalyst-faq";
import { faqPageLd, JsonLd } from "@/components/marketing/json-ld";
import { plainFaq } from "@/lib/landing/faq";
import { logger } from "@/lib/logger";
import { metaDescription, metaTitle, openGraph } from "@/lib/metadata";

const path = "/";

export const metadata: Metadata = {
  title: metaTitle,
  description: metaDescription,
  alternates: {
    canonical: path,
  },
  openGraph: {
    ...openGraph,
    url: path,
  },
};

export default function Home() {
  logger.info("Hello, Catalyst!");

  return (
    <>
      <JsonLd data={faqPageLd(plainFaq(FAQ))} />
      <main className="flex flex-col">
        <CatalystHero />
        <div className="fam-frame">
          <ReviewLoop />
          <ClosedLoop />
          <ShipLoop />
          <McpServer />
          <LeanStart />
          <Faq />
        </div>
        <FinalCta />
      </main>
    </>
  );
}
