import { cacheLife } from "next/cache";
import { humanizeAge } from "@/lib/landing/proof";
import { getRepoPushedAt } from "@/lib/repo";

export type Stat = { label: string; value: string };

export async function lastCommitStats(): Promise<Stat[]> {
  "use cache";
  cacheLife("hours");

  const pushedAt = await getRepoPushedAt();

  return pushedAt ? [{ label: "last commit", value: humanizeAge(pushedAt) }] : [];
}
