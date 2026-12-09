import "@/components/landing/shared/palette.css";
import "@/components/landing/shared/family/family.css";
import type React from "react";
import GithubStars from "@/components/github-stars";
import { CatalystFooter, CatalystHeader } from "@/components/landing/catalyst/family/end";
import { JsonLd, organizationLd, webSiteLd } from "@/components/marketing/json-ld";

// @catalyst:auth-start

import { Suspense } from "react";
import { AuthNav, AuthNavSkeleton } from "@/components/auth/auth-nav";
// @catalyst:auth-end

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="dark product-root product-catalyst k7-family flex w-full flex-1 flex-col">
      <JsonLd data={organizationLd()} />
      <JsonLd data={webSiteLd()} />
      <CatalystHeader
        actions={
          <>
            <GithubStars />
            {/* @catalyst:auth-start */}
            <Suspense fallback={<AuthNavSkeleton />}>
              <AuthNav />
            </Suspense>
            {/* @catalyst:auth-end */}
          </>
        }
      />
      {children}
      <CatalystFooter />
    </div>
  );
}
