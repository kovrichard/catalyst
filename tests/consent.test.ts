import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { runInNewContext } from "node:vm";
import {
  googleTagsScript,
  gtagScriptId,
  readConsent,
  shouldLoadGoogleTags,
  subscribeToConsent,
  writeConsent,
} from "@/lib/consent";

function fakeStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));

  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
}

type TagRun = { dataLayer: unknown[][]; loadedScripts: string[] };

function runTagsScript(script: string, stored: Record<string, string> = {}): TagRun {
  const loadedScripts: string[] = [];
  const sandbox: Record<string, unknown> = {
    localStorage: fakeStorage(stored),
    document: {
      createElement: () => ({}),
      head: { appendChild: (el: { src: string }) => loadedScripts.push(el.src) },
    },
  };
  sandbox.window = sandbox;
  runInNewContext(script, sandbox);
  const dataLayer = (sandbox.dataLayer as ArrayLike<unknown>[]).map((entry) =>
    Array.from(entry)
  );

  return { dataLayer, loadedScripts };
}

function commands(run: TagRun, name: string) {
  return run.dataLayer.filter((entry) => entry[0] === name);
}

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
    const run = runTagsScript(googleTagsScript(ids));

    expect(run.dataLayer[0]?.[0]).toBe("consent");
    expect(run.dataLayer[0]?.[1]).toBe("default");
    expect(run.loadedScripts).toEqual([
      "https://www.googletagmanager.com/gtm.js?id=GTM-TEST",
    ]);
  });

  it("defaults every consent type to denied unless the stored answer is granted", () => {
    const denied = runTagsScript(googleTagsScript(ids));
    const granted = runTagsScript(googleTagsScript(ids), { "ga-consent": "granted" });
    const allTypes = (value: string) => ({
      ad_storage: value,
      ad_user_data: value,
      ad_personalization: value,
      analytics_storage: value,
    });

    expect(commands(denied, "consent")[0]?.[2]).toEqual(allTypes("denied"));
    expect(commands(granted, "consent")[0]?.[2]).toEqual(allTypes("granted"));
  });

  it("configures each Google ID with signals and ad personalization off", () => {
    const run = runTagsScript(googleTagsScript(ids));
    const privateConfig = {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    };

    expect(commands(run, "config")).toEqual([
      ["config", "G-TEST", privateConfig],
      ["config", "AW-TEST", privateConfig],
    ]);
  });

  it("leaves out tags that are not configured", () => {
    const run = runTagsScript(googleTagsScript({ gaId: "G-TEST" }));

    expect(commands(run, "config").map((entry) => entry[1])).toEqual(["G-TEST"]);
    expect(run.loadedScripts).toEqual([]);
  });
});

describe("gtagScriptId", () => {
  it("loads gtag.js for Analytics, or for Ads when Analytics is unset or empty", () => {
    expect(gtagScriptId({ gaId: "G-TEST", googleAdsId: "AW-TEST" })).toBe("G-TEST");
    expect(gtagScriptId({ gaId: "", googleAdsId: "AW-TEST" })).toBe("AW-TEST");
    expect(gtagScriptId({ googleAdsId: "AW-TEST" })).toBe("AW-TEST");
    expect(gtagScriptId({ gaId: "", googleAdsId: "" })).toBeUndefined();
  });
});

describe("stored consent", () => {
  const globals = globalThis as Record<string, unknown>;

  beforeEach(() => {
    globals.localStorage = fakeStorage();
    globals.window = new EventTarget();
  });

  afterEach(() => {
    Reflect.deleteProperty(globals, "localStorage");
    Reflect.deleteProperty(globals, "window");
  });

  it("is unanswered until the visitor picks, then reads back their answer", () => {
    expect(readConsent()).toBeNull();
    writeConsent("denied");
    expect(readConsent()).toBe("denied");
    writeConsent("granted");
    expect(readConsent()).toBe("granted");
  });

  it("treats an unknown stored value as unanswered", () => {
    globals.localStorage = fakeStorage({ "ga-consent": "maybe" });

    expect(readConsent()).toBeNull();
  });

  it("notifies subscribers of a write until they unsubscribe", () => {
    let calls = 0;
    const unsubscribe = subscribeToConsent(() => calls++);

    writeConsent("granted");
    unsubscribe();
    writeConsent("denied");

    expect(calls).toBe(1);
  });
});
