import { describe, expect, it } from "bun:test";
import { googleTagsScript, shouldLoadGoogleTags } from "@/lib/consent";

describe("shouldLoadGoogleTags", () => {
  it("basic mode loads Google tags only after the visitor accepts", () => {
    expect(shouldLoadGoogleTags("basic", null)).toBe(false);
    expect(shouldLoadGoogleTags("basic", "denied")).toBe(false);
    expect(shouldLoadGoogleTags("basic", "granted")).toBe(true);
  });

  it("advanced mode loads Google tags up front, consent gates their cookies", () => {
    expect(shouldLoadGoogleTags("advanced", null)).toBe(true);
    expect(shouldLoadGoogleTags("advanced", "denied")).toBe(true);
  });
});

describe("googleTagsScript", () => {
  const ids = { gaId: "G-TEST", gtmId: "GTM-TEST", googleAdsId: "AW-TEST" };

  it("sets the consent default before any config or GTM load", () => {
    const script = googleTagsScript(ids);
    const consentDefault = script.indexOf("'consent', 'default'");

    expect(consentDefault).toBeGreaterThan(-1);
    expect(consentDefault).toBeLessThan(script.indexOf("'config', 'G-TEST'"));
    expect(consentDefault).toBeLessThan(script.indexOf("'config', 'AW-TEST'"));
    expect(consentDefault).toBeLessThan(script.indexOf("gtm.js?id=GTM-TEST"));
  });

  it("defaults to denied unless the stored answer is granted", () => {
    expect(googleTagsScript(ids)).toContain(
      "localStorage.getItem('ga-consent') === 'granted' ? 'granted' : 'denied'"
    );
  });

  it("leaves out tags that are not configured", () => {
    const script = googleTagsScript({ gaId: "G-TEST" });

    expect(script).toContain("'config', 'G-TEST'");
    expect(script).not.toContain("gtm.js");
    expect(script).not.toContain("AW-");
  });
});
