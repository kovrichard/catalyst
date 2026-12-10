"use client";

import { useEffect, useState } from "react";
import { CatalystLogo } from "@/components/catalyst-logo";
import { CATALYST_PAGE_URL } from "@/components/marketing/catalyst-page";

export default function CatalystBadge() {
  const [source, setSource] = useState("");
  const medium = "utm_medium=referral";
  const campaign = "utm_campaign=made-with-badge";

  useEffect(() => {
    setSource(`utm_source=${globalThis.location.hostname}`);
  }, []);

  const queryParams = [source, medium, campaign].filter(Boolean).join("&");

  return (
    <a
      href={`${CATALYST_PAGE_URL}?${queryParams}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center gap-2 rounded-md border bg-card px-3 py-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
    >
      <span>Made with</span>
      <CatalystLogo className="h-3" />
    </a>
  );
}
