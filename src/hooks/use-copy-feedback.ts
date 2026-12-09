"use client";

import { useEffect, useState } from "react";

export function useCopyFeedback(
  copy: () => Promise<void>,
  confirmationMs = 1500
): { copied: boolean; copyNow: () => Promise<void> } {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = setTimeout(() => setCopied(false), confirmationMs);

    return () => clearTimeout(timer);
  }, [copied, confirmationMs]);

  async function copyNow() {
    try {
      await copy();
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return { copied, copyNow };
}
