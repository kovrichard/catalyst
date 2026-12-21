"use client";

import Clarity from "@microsoft/clarity";
import { Cookie } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { type Consent, readConsent, writeConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

declare global {
  // biome-ignore lint/style/useConsistentTypeDefinitions: augmenting the global Window requires declaration merging, which only an interface provides
  interface Window {
    // biome-ignore lint/suspicious/noExplicitAny: TODO: Need further investigation
    gtag?: (...args: any[]) => void;
    // biome-ignore lint/suspicious/noExplicitAny: TODO: Need further investigation
    clarity?: (...args: any[]) => void;
  }
}

export default function CookiePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const updateConsent = (consent: Consent) => {
    writeConsent(consent);

    if (window.gtag) {
      window.gtag("consent", "update", {
        ad_storage: consent,
        ad_user_data: consent,
        ad_personalization: consent,
        analytics_storage: consent,
      });
    }

    if (window.clarity) {
      Clarity.consent(consent === "granted");
    }

    // Wait for exit animation to complete before hiding
    setTimeout(() => {
      setIsOpen(false);
      setIsExiting(false);
    }, 300); // Match the exit animation duration
  };

  const handleAccept = () => {
    setIsExiting(true);
    updateConsent("granted");
  };

  const handleReject = () => {
    setIsExiting(true);
    updateConsent("denied");
  };

  useEffect(() => {
    if (readConsent() === null) {
      // Small delay to ensure smooth entry animation
      setTimeout(() => setIsOpen(true), 1000);
    }
  }, []);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed right-4 bottom-4 z-50 max-w-[calc(100vw-2rem)] rounded-lg border bg-background p-4 shadow-lg sm:max-w-md",
        "cookie-popup-bottom",
        isExiting && "exiting"
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        <Cookie />
        <h4 className="font-semibold">Cookie consent</h4>
      </div>
      <div className="mb-3 text-sm">
        <p>This website uses cookies to improve the user experience.</p>
      </div>
      <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
        <Button variant="link" asChild>
          <Link href="/privacy-policy">Read more</Link>
        </Button>
        <Button onClick={handleReject} variant="ghost" className="w-full border sm:w-28">
          Reject
        </Button>
        <Button onClick={handleAccept} className="w-full sm:w-28">
          Accept
        </Button>
      </div>
    </div>
  );
}
