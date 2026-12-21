import { useSyncExternalStore } from "react";
import { readConsent, subscribeToConsent } from "@/lib/consent";

export function useConsent() {
  return useSyncExternalStore(subscribeToConsent, readConsent, () => null);
}
