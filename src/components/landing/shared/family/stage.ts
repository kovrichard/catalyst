import type { LookTokens } from "@/components/landing/stage";

const FAMILY_TOKENS: LookTokens = {
  "--ss-font": "inherit",
  "--ss-mono": "var(--font-product-mono), ui-monospace, monospace",
  "--ss-accent": "var(--product)",
  "--ss-accent-2": "var(--product)",
};

export const FAMILY_STAGE = {
  theme: "dark",
  play: "once",
  tokens: FAMILY_TOKENS,
} as const;
