"use client";

import Clarity from "@microsoft/clarity";
import Script from "next/script";
import { useEffect } from "react";
import { useConsent } from "@/hooks/use-consent";
import {
  type ConsentMode,
  googleTagsScript,
  gtagScriptId,
  shouldLoadGoogleTags,
} from "@/lib/consent";

export default function Analytics({
  environment,
  consentMode,
  gaId,
  gtmId,
  googleAdsId,
  clarityId,
}: Readonly<{
  environment: string;
  consentMode: ConsentMode;
  gaId?: string;
  gtmId?: string;
  googleAdsId?: string;
  clarityId?: string;
}>) {
  const consent = useConsent();
  const isProd = environment === "production";
  const hasGoogleTags = Boolean(gaId || gtmId || googleAdsId);
  const loadGoogleTags =
    isProd && hasGoogleTags && shouldLoadGoogleTags(consentMode, consent);
  const loadClarity = isProd && Boolean(clarityId) && consent === "granted";
  const gtagId = gtagScriptId({ gaId, googleAdsId });

  useEffect(() => {
    if (loadClarity && clarityId) {
      Clarity.init(clarityId);
      Clarity.consent();
    }
  }, [loadClarity, clarityId]);

  if (!loadGoogleTags) {
    return null;
  }

  return (
    <>
      {/* biome-ignore lint/correctness/useUniqueElementIds: next/script keys inline scripts by id to dedupe them across renders */}
      <Script id="google-tags" strategy="lazyOnload">
        {googleTagsScript({ gaId, gtmId, googleAdsId })}
      </Script>
      {gtagId ? (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`}
          strategy="lazyOnload"
        />
      ) : null}
    </>
  );
}
