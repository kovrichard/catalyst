import { REPO_URL } from "@/lib/repo";

export const catalyst = {
  path: "/",
  repo: REPO_URL,
  install: `git clone ${REPO_URL}.git`,
};
