import type { Metadata } from "next";
import { Hero } from "@/components/marketing/hero";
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
    <main className="flex flex-1 flex-col">
      <Hero />
    </main>
  );
}
