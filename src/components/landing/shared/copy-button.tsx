"use client";

import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopyFeedback } from "@/hooks/use-copy-feedback";

export function CopyButton({
  text,
  label = "Copy command",
}: {
  text: string | (() => string);
  label?: string;
}) {
  const { copied, copyNow } = useCopyFeedback(() =>
    navigator.clipboard.writeText(typeof text === "function" ? text() : text)
  );

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={copyNow}
      aria-label={copied ? "Copied" : label}
      className="relative size-6 shrink-0 rounded-md text-muted-foreground after:absolute after:-inset-3 hover:text-foreground [&_svg]:size-3"
    >
      {copied ? <Check className="text-success" /> : <Copy />}
    </Button>
  );
}
