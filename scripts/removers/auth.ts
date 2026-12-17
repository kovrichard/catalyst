import { removeMcp } from "./mcp";
import { Remover } from "./remover";
import { removeStorage } from "./storage";
import { removeStripe } from "./stripe";

const AUTH_FILES_TO_DELETE = [
  "src/auth.ts",
  "src/types/auth.ts",
  "src/types/user.ts",
  "src/lib/dao/users.ts",
  "src/lib/dao/notifications.ts",
  "src/lib/actions/users.ts",
  "src/lib/actions/notifications.ts",
  "src/lib/session.ts",
  "src/lib/auth-client.ts",
  "src/lib/turnstile.ts",
  "src/hooks/use-toast.tsx",
  "src/proxy.ts",
  "tests/turnstile.test.ts",
  "tests/passkey-label.test.ts",
];

const AUTH_FOLDERS_TO_DELETE = [
  "src/app/(auth)",
  "src/app/(protected)",
  "src/app/api/auth",
  "src/components/auth",
  "src/components/notifications",
  "src/components/settings",
  "src/components/sidebar",
];

const AUTH_FILES_TO_MODIFY = [
  "Dockerfile",
  "src/app/(public)/layout.tsx",
  "src/components/bottom-navigation.tsx",
  "src/components/footer/site-footer.tsx",
  "src/components/marketing/hero.tsx",
  "src/lib/config.ts",
  "src/lib/public-config.ts",
  "src/lib/utils.ts",
  "src/app/sitemap.ts",
  "src/lib/trpc/init.ts",
  "src/lib/trpc/routers/_app.ts",
  "tests/env.fixture",
  "tests/utils.test.ts",
];

const AUTH_PACKAGES_TO_UNINSTALL = [
  "better-auth",
  "@hookform/resolvers",
  "@marsidev/react-turnstile",
  "react-hook-form",
  "javascript-time-ago",
];

const remover = new Remover({
  featureName: "Auth",
  filesToDelete: AUTH_FILES_TO_DELETE,
  directoriesToDelete: AUTH_FOLDERS_TO_DELETE,
  filesToModify: AUTH_FILES_TO_MODIFY,
  packagesToUninstall: AUTH_PACKAGES_TO_UNINSTALL,
});

export async function removeAuth(dryRun = false): Promise<void> {
  await remover.run(dryRun);
  await removeStripe(dryRun);
  await removeMcp(dryRun);
  await removeStorage(dryRun);
}
